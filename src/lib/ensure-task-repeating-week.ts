import {
  ensureRepeatingCurrentWeek,
  isValidRepeatingPattern,
  migrateLegacyRepeatPattern,
  EMPTY_REPEAT_PATTERN,
} from "@/lib/task-repeating";
import { prisma } from "@/lib/prisma";

export async function syncTaskRepeatingWeek(taskId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return null;

  const legacy = migrateLegacyRepeatPattern(task.repeating);
  const { repeating, repeatingWeekStart, changed } = ensureRepeatingCurrentWeek(
    legacy,
    task.repeatingWeekStart,
  );

  if (!changed && task.repeating === repeating) {
    return { id: task.id, repeating, repeatingWeekStart };
  }

  const data = {
    repeating: isValidRepeatingPattern(repeating)
      ? repeating
      : EMPTY_REPEAT_PATTERN,
    repeatingWeekStart,
  };

  await prisma.task.update({
    where: { id: taskId },
    data,
  });

  return { id: task.id, repeating: data.repeating, repeatingWeekStart };
}

export async function repeatingTaskIds(userId: string) {
  const tasks = await prisma.task.findMany({
    where: { project: { userId } },
    select: { id: true, repeating: true },
  });

  const ids: string[] = [];
  for (const task of tasks) {
    const legacy = migrateLegacyRepeatPattern(task.repeating);
    if (!/[ox]/.test(legacy)) continue;
    ids.push(task.id);
  }
  return ids;
}

export async function syncAllRepeatingTasksForDisplay(userId: string) {
  const ids = await repeatingTaskIds(userId);
  await Promise.all(ids.map((id) => syncTaskRepeatingWeek(id)));
}