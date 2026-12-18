import { ProjectStatus } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth/require-user";
import { latestProjectUpdateDates } from "@/lib/project-latest-update";
import { daysSince } from "@/lib/project-update-tone";
import {
  ensureGeneralTasksProject,
  GENERAL_TASKS_PROJECT_NAME,
} from "@/lib/general-tasks-project";
import { syncAllRepeatingTasksForDisplay } from "@/lib/ensure-task-repeating-week";
import { prisma } from "@/lib/prisma";
import { repeatingMissStreakWithinLimit } from "@/lib/repeating-miss-streak";
import {
  EMPTY_REPEAT_PATTERN,
  isRepeatingPattern,
  migrateLegacyRepeatPattern,
} from "@/lib/task-repeating";
import {
  HealthCheckCard,
  type HealthCheckEntry,
} from "@/components/HealthCheckCard";
import { connection } from "next/server";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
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

export async function OverviewSummary() {
  await connection();
  const user = await requireUser();
  const now = new Date();
  const owned = { userId: user.id };

  const todayStart = startOfDay(now);

  await syncAllRepeatingTasksForDisplay(user.id);

  const [
    activeProjects,
    prioCount,
    prioProjects,
    lastUpdates,
    firstOverdueTask,
    generalProject,
    activeProjectsWithoutNextStep,
    repeatingTasks,
    activeProjectsList,
  ] = await Promise.all([
      prisma.project.count({
        where: { ...owned, status: ProjectStatus.active },
      }),
      prisma.project.count({ where: { ...owned, isPrio: true } }),
      prisma.project.findMany({
        where: { ...owned, isPrio: true },
        select: { id: true },
      }),
      latestProjectUpdateDates(user.id),
      prisma.task.findFirst({
        where: {
          ...owned,
          done: false,
          scheduledAt: { lt: todayStart },
          repeating: EMPTY_REPEAT_PATTERN,
        },
        orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
        select: { id: true, projectId: true },
      }),
      ensureGeneralTasksProject(user.id),
      prisma.project.findMany({
        where: {
          ...owned,
          status: ProjectStatus.active,
          nextTaskId: null,
          NOT: { name: GENERAL_TASKS_PROJECT_NAME },
        },
        select: {
          id: true,
          name: true,
          isPrio: true,
          targetDate: true,
        },
      }),
      prisma.task.findMany({
        where: { ...owned, repeating: { not: EMPTY_REPEAT_PATTERN } },
        select: {
          repeating: true,
          repeatingMonthly: true,
          repeatingMonthWeeks: true,
        },
      }),
      prisma.project.findMany({
        where: { ...owned, status: ProjectStatus.active },
        select: {
          id: true,
          name: true,
          isPrio: true,
          targetDate: true,
          createdAt: true,
        },
      }),
    ]);

  const fewerThanSevenActive = activeProjects < 7;

  const prioToActiveRatioOk =
    activeProjects === 0
      ? prioCount === 0
      : prioCount / activeProjects <= 0.3;

  const allPriosOnTrack =
    prioProjects.length === 0 ||
    prioProjects.every((project) => {
      const last = lastUpdates.get(project.id);
      if (!last) return false;
      return daysSince(last, now) <= 2;
    });

  const noOverdueTasks = firstOverdueTask === null;
  const firstOverdueTaskHref = firstOverdueTask
    ? `/projects/${firstOverdueTask.projectId ?? generalProject.id}?task=${firstOverdueTask.id}`
    : null;

  const projectsMissingNextStep = [...activeProjectsWithoutNextStep].sort(
    byPriorityThenDate,
  );
  const allProjectsHaveNextStep = projectsMissingNextStep.length === 0;
  const firstProjectMissingNextStepHref = projectsMissingNextStep[0]
    ? `/projects/${projectsMissingNextStep[0].id}`
    : null;

  const repeatingTasksForStreak = repeatingTasks.filter((task) =>
    isRepeatingPattern(migrateLegacyRepeatPattern(task.repeating)),
  );
  const repeatingMissStreakOk = repeatingMissStreakWithinLimit(
    repeatingTasksForStreak,
    now,
  );

  const stagnatingProjects = activeProjectsList
    .filter((project) => {
      const lastActivity =
        lastUpdates.get(project.id) ?? project.createdAt;
      return daysSince(lastActivity, now) > 6;
    })
    .sort(byPriorityThenDate);
  const noStagnatingProjects = stagnatingProjects.length === 0;
  const firstStagnatingProjectHref = stagnatingProjects[0]
    ? `/projects/${stagnatingProjects[0].id}`
    : null;

  const checks: HealthCheckEntry[] = [
    {
      ok: fewerThanSevenActive,
      href: "/projects",
      label: "Fewer than 7 active projects",
    },
    {
      ok: prioToActiveRatioOk,
      href: "/projects",
      label: "Prio-to-active ratio is not more than 30%",
    },
    {
      ok: allPriosOnTrack,
      href: "/projects",
      label: "All prios on track (updated within the last 2 days)",
    },
    {
      ok: noStagnatingProjects,
      href: firstStagnatingProjectHref,
      label: "No stagnating projects",
    },
    {
      ok: allProjectsHaveNextStep,
      href: firstProjectMissingNextStepHref,
      label: "All projects have a defined next step",
    },
    {
      ok: noOverdueTasks,
      href: firstOverdueTaskHref,
      label: "No overdue tasks",
    },
    {
      ok: repeatingMissStreakOk,
      href: "/repeating",
      label: "Strong repeating tasks streak",
    },
  ];

  return <HealthCheckCard checks={checks} />;
}