import {
  addWeeks,
  dateKeyFromDate,
  startOfDayLocal,
  startOfWeekMonday,
} from "@/lib/calendar-dates";
import { loadTimeBlocksForWeek } from "@/lib/time-block.server";
import { prisma } from "@/lib/prisma";

export type WeekTaskItem = {
  id: string;
  name: string;
  scheduledAtIso: string;
  dateKey: string;
  projectId: string | null;
  projectName: string | null;
  count: number;
  checked: number;
};

export async function loadWeekPageData(userId: string, weekStartMonday: Date) {
  const weekEnd = addWeeks(weekStartMonday, 1);

  const [tasks, timeBlocks] = await Promise.all([
    prisma.task.findMany({
    where: {
      userId,
      scheduledAt: { gte: weekStartMonday, lt: weekEnd },
      done: false,
    },
    select: {
      id: true,
      name: true,
      scheduledAt: true,
      projectId: true,
      count: true,
      checked: true,
      project: { select: { name: true } },
    },
      orderBy: [{ scheduledAt: "asc" }, { name: "asc" }],
    }),
    loadTimeBlocksForWeek(userId, weekStartMonday),
  ]);

  return {
    tasks: tasks.map((task) => ({
      id: task.id,
      name: task.name,
      scheduledAtIso: task.scheduledAt!.toISOString(),
      dateKey: dateKeyFromDate(startOfDayLocal(task.scheduledAt!)),
      projectId: task.projectId,
      projectName: task.project?.name ?? null,
      count: task.count,
      checked: task.checked,
    })) satisfies WeekTaskItem[],
    timeBlocks,
  };
}

export function defaultWeekStart() {
  return startOfWeekMonday(new Date());
}