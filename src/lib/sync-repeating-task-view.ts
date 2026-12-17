import { syncTaskRepeatingWeek } from "@/lib/ensure-task-repeating-week";
import {
  isRepeatingDueOn,
  isRepeatingDoneOn,
  isRepeatingPattern,
} from "@/lib/task-repeating";
import { prisma } from "@/lib/prisma";

export async function syncRepeatingTaskViewState(
  taskId: string,
  now = new Date(),
) {
  await syncTaskRepeatingWeek(taskId);
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || !isRepeatingPattern(task.repeating)) return;

  if (
    !isRepeatingDueOn(task.repeating, now, {
      repeatingMonthly: task.repeatingMonthly,
      repeatingMonthWeeks: task.repeatingMonthWeeks,
    })
  ) {
    return;
  }

  const shouldBeDone = isRepeatingDoneOn(task.repeating, now);
  const done = shouldBeDone;
  const checked = shouldBeDone ? task.count : 0;

  if (task.done === done && task.checked === checked) return;

  await prisma.task.update({
    where: { id: taskId },
    data: { done, checked },
  });
}

export async function syncRepeatingTasksViewState(
  taskIds: string[],
  now = new Date(),
) {
  await Promise.all(taskIds.map((id) => syncRepeatingTaskViewState(id, now)));
}