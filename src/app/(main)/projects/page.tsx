import { ProjectList, type ProjectRow } from "@/components/ProjectList";
import { latestProjectUpdateDates } from "@/lib/project-latest-update";
import { daysSince, updateTone } from "@/lib/project-update-tone";
import { describeTaskScheduledAt } from "@/lib/task-scheduled-label";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";
import { Suspense } from "react";

const foldedStatuses = ["idle", "done", "closed"] as const;

function describeLastUpdated(updatedAt: Date, now: Date) {
  const days = daysSince(updatedAt, now);

  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;

  let months =
    (now.getFullYear() - updatedAt.getFullYear()) * 12 +
    (now.getMonth() - updatedAt.getMonth());
  if (now.getDate() < updatedAt.getDate()) months -= 1;

  if (days >= 365 || months >= 12) return "more than a year ago";
  if (months <= 1) return "1 month ago";
  return `${months} months ago`;
}

function toRow(
  project: {
    id: string;
    name: string;
    status: string;
    isPrio: boolean;
    targetDate: Date | null;
  },
  lastUpdateAt: Date | undefined,
  now: Date,
): ProjectRow {
  return {
    id: project.id,
    name: project.name,
    status: project.status,
    isPrio: project.isPrio,
    targetDate: project.targetDate
      ? describeTaskScheduledAt(project.targetDate, now)
      : null,
    lastUpdated: lastUpdateAt ? describeLastUpdated(lastUpdateAt, now) : null,
    updateTone: lastUpdateAt
      ? updateTone(daysSince(lastUpdateAt, now))
      : null,
  };
}

function byPriorityThenDate(
  a: { isPrio: boolean; targetDate: Date | null; name: string },
  b: { isPrio: boolean; targetDate: Date | null; name: string },
) {
  if (a.isPrio !== b.isPrio) return a.isPrio ? -1 : 1;
  const aTime = a.targetDate?.getTime() ?? Number.POSITIVE_INFINITY;
  const bTime = b.targetDate?.getTime() ?? Number.POSITIVE_INFINITY;
  if (aTime !== bTime) return aTime - bTime;
  return a.name.localeCompare(b.name);
}

async function Projects() {
  await connection();
  const user = await requireUser();
  const [projects, lastUpdates] = await Promise.all([
    prisma.project.findMany({ where: { userId: user.id } }),
    latestProjectUpdateDates(user.id),
  ]);

  if (projects.length === 0) {
    return <p className="text-zinc-500">Feels a bit empty. No projects yet.</p>;
  }

  const now = new Date();
  const active = projects
    .filter((project) => project.status === "active")
    .sort(byPriorityThenDate)
    .map((project) => toRow(project, lastUpdates.get(project.id), now));

  const sections = foldedStatuses.flatMap((status) => {
    const rows = projects
      .filter((project) => project.status === status)
      .sort(byPriorityThenDate)
      .map((project) => toRow(project, lastUpdates.get(project.id), now));
    return rows.length > 0 ? [{ status, projects: rows }] : [];
  });

  return <ProjectList active={active} sections={sections} />;
}

export default function ProjectsPage() {
  return (
    <div className="px-8 pt-10">
      <div className="mx-auto w-full xl:w-1/2 xl:min-w-0">
        <Suspense>
          <Projects />
        </Suspense>
      </div>
    </div>
  );
}
