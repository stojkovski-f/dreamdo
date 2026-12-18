import { TimeBlockStatus } from "@/generated/prisma/enums";
import { addWeeks, startOfDayLocal } from "@/lib/calendar-dates";
import {
  timeBlockEndsAt,
  timeBlockFromPrisma,
  type TimeBlockStatus as TimeBlockStatusId,
} from "@/lib/time-block";
import { prisma } from "@/lib/prisma";

function dayRange(day: Date) {
  const start = startOfDayLocal(day);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export async function findTimeBlocksForDay(
  userId: string,
  day: Date,
  status?: TimeBlockStatusId,
) {
  const { start, end } = dayRange(day);
  const rows = await prisma.timeBlock.findMany({
    where: {
      userId,
      date: { gte: start, lt: end },
      ...(status ? { status: status as TimeBlockStatus } : {}),
    },
    orderBy: { startMinute: "asc" },
  });
  return rows.map(timeBlockFromPrisma);
}

export async function findTimeBlocksUpcoming(userId: string, today: Date) {
  const { start: todayStart } = dayRange(today);
  const tomorrow = new Date(todayStart);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const end = new Date(tomorrow);
  end.setDate(end.getDate() + 7);
  const rows = await prisma.timeBlock.findMany({
    where: {
      userId,
      date: { gte: tomorrow, lt: end },
      status: TimeBlockStatus.scheduled,
    },
    orderBy: [{ date: "asc" }, { startMinute: "asc" }],
    take: 10,
  });
  return rows.map(timeBlockFromPrisma);
}

export async function findMissedTimeBlocksPast7Days(userId: string) {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const rows = await prisma.timeBlock.findMany({
    where: {
      userId,
      status: TimeBlockStatus.missed,
    },
    orderBy: [{ date: "desc" }, { startMinute: "desc" }],
  });

  return rows
    .map(timeBlockFromPrisma)
    .filter((block) => {
      const endedAt = timeBlockEndsAt(block.dateKey, block.endMin);
      return endedAt.getTime() >= weekAgo.getTime() && endedAt.getTime() < now.getTime();
    });
}

export async function loadTimeBlocksForWeek(
  userId: string,
  weekStartMonday: Date,
) {
  const weekEnd = addWeeks(weekStartMonday, 1);
  const rows = await prisma.timeBlock.findMany({
    where: {
      userId,
      date: { gte: weekStartMonday, lt: weekEnd },
    },
    orderBy: [{ date: "asc" }, { startMinute: "asc" }],
  });
  return rows.map(timeBlockFromPrisma);
}