import { OverviewMetric } from "@/components/OverviewMetric";
import { latestProjectUpdateDates } from "@/lib/project-latest-update";
import { daysSince } from "@/lib/project-update-tone";
import { ProjectStatus } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import {
  findTasksForToday,
  isTaskDoneForToday,
} from "@/lib/tasks-for-today";
import { connection } from "next/server";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export async function OverviewActivity() {
  await connection();
  const user = await requireUser();
  const now = new Date();
  const today = startOfDay(now);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const owned = { userId: user.id };
  const [prioProjects, lastUpdates, updatesToday, tasksForToday, activeProjects] =
    await Promise.all([
      prisma.project.findMany({
        where: { isPrio: true, ...owned },
        select: { id: true },
      }),
      latestProjectUpdateDates(user.id),
      prisma.projectUpdate.findMany({
        where: {
          project: owned,
          date: { gte: today, lt: tomorrow },
        },
        select: {
          projectId: true,
          id: true,
          project: { select: { status: true } },
        },
      }),
      findTasksForToday(user.id, now),
      prisma.project.count({
        where: { ...owned, status: ProjectStatus.active },
      }),
    ]);

  const tasksToday = tasksForToday.length;
  const tasksDoneToday = tasksForToday.filter((task) =>
    isTaskDoneForToday(task, now),
  ).length;

  const prioTotal = prioProjects.length;
  const prioUpdatedToday = prioProjects.filter((project) => {
    const last = lastUpdates.get(project.id);
    return last != null && daysSince(last, now) <= 0;
  }).length;

  const updatesPostedToday = updatesToday.length;
  const activeProjectsUpdatedToday = new Set(
    updatesToday
      .filter((update) => update.project.status === ProjectStatus.active)
      .map((update) => update.projectId),
  ).size;

  return (
    <section className="min-w-0 rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
        Activity
      </p>
      <p className="mt-1 text-xs text-zinc-500">Today</p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <OverviewMetric label="Active projects updated">
          <p className="text-foreground">
            <span className="text-2xl font-light">
              {activeProjectsUpdatedToday}
            </span>
            <span className="text-lg font-extralight text-zinc-400 dark:text-zinc-500">
              /{activeProjects}
            </span>
          </p>
        </OverviewMetric>

        <OverviewMetric label="Updates posted">
          <p className="text-2xl font-light text-foreground">
            {updatesPostedToday}
          </p>
        </OverviewMetric>

        <OverviewMetric label="Prio touched">
          <p className="text-foreground">
            <span className="text-2xl font-light">{prioUpdatedToday}</span>
            <span className="text-lg font-extralight text-zinc-400 dark:text-zinc-500">
              /{prioTotal}
            </span>
          </p>
        </OverviewMetric>

        <OverviewMetric label="Today's tasks done">
          <p className="text-foreground">
            <span className="text-2xl font-light">{tasksDoneToday}</span>
            <span className="text-lg font-extralight text-zinc-400 dark:text-zinc-500">
              /{tasksToday}
            </span>
          </p>
        </OverviewMetric>
      </div>
    </section>
  );
}