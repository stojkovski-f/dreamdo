import { syncRepeatingTasksViewState } from "@/lib/sync-repeating-task-view";
import {
  EMPTY_REPEAT_PATTERN,
  isRepeatingDoneToday,
  isRepeatingDueToday,
  isRepeatingPattern,
  migrateLegacyRepeatPattern,
} from "@/lib/task-repeating";
import { prisma } from "@/lib/prisma";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export async function findTaskIdsForToday(userId: string, now = new Date()) {
  const start = startOfDay(now);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const [scheduledToday, repeatingCandidates] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        scheduledAt: { gte: start, lt: end },
      },
      select: { id: true },
    }),
    prisma.task.findMany({
      where: {
        userId,
        repeating: { not: EMPTY_REPEAT_PATTERN },
      },
      select: {
        id: true,
        repeating: true,
        repeatingMonthly: true,
        repeatingMonthWeeks: true,
      },
    }),
  ]);

  const ids = new Set(scheduledToday.map((task) => task.id));

  for (const task of repeatingCandidates) {
    const pattern = migrateLegacyRepeatPattern(task.repeating);
    if (
      isRepeatingPattern(pattern) &&
      isRepeatingDueToday(pattern, now, {
        repeatingMonthly: task.repeatingMonthly,
        repeatingMonthWeeks: task.repeatingMonthWeeks,
      })
    ) {
      ids.add(task.id);
    }
  }

  return [...ids];
}

export async function findTasksForToday(userId: string, now = new Date()) {
  const ids = await findTaskIdsForToday(userId, now);
  if (ids.length === 0) return [];

  await syncRepeatingTasksViewState(ids, now);

  return prisma.task.findMany({
    where: { id: { in: ids }, userId },
    orderBy: [{ done: "asc" }, { createdAt: "asc" }],
  });
}

type TodayTask = Awaited<ReturnType<typeof findTasksForToday>>[number];

export function isTaskDoneForToday(
  task: Pick<
    TodayTask,
    | "done"
    | "repeating"
    | "repeatingMonthly"
    | "repeatingMonthWeeks"
  >,
  now = new Date(),
) {
  const pattern = migrateLegacyRepeatPattern(task.repeating);
  if (
    isRepeatingPattern(pattern) &&
    isRepeatingDueToday(pattern, now, {
      repeatingMonthly: task.repeatingMonthly,
      repeatingMonthWeeks: task.repeatingMonthWeeks,
    })
  ) {
    return isRepeatingDoneToday(pattern, now);
  }
  return task.done;
}

export async function findTasksDoneToday(userId: string, now = new Date()) {
  const tasks = await findTasksForToday(userId, now);
  return tasks.filter((task) => isTaskDoneForToday(task, now));
}

export async function findTasksTodoToday(userId: string, now = new Date()) {
  const tasks = await findTasksForToday(userId, now);
  return tasks.filter((task) => !isTaskDoneForToday(task, now));
}