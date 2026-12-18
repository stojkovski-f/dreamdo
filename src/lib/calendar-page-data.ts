import { ProjectStatus, TimeBlockStatus } from "@/generated/prisma/enums";
import { dateKeyFromDate, startOfDayLocal } from "@/lib/calendar-dates";
import {
  timeBlockFromPrisma,
  type TimeBlockColorId,
  type TimeBlockStatus as TimeBlockStatusId,
} from "@/lib/time-block";
import { prisma } from "@/lib/prisma";

export type CalendarTaskItem = {
  id: string;
  name: string;
  done: boolean;
  count: number;
  checked: number;
  dateKey: string;
  projectId: string | null;
  projectName: string | null;
};

export type CalendarDeadlineItem = {
  id: string;
  name: string;
  dateKey: string;
};

export type CalendarTimeBlockItem = {
  id: string;
  dateKey: string;
  startMin: number;
  endMin: number;
  description: string;
  isEvent: boolean;
  status: TimeBlockStatusId;
  color: TimeBlockColorId;
};

export async function loadCalendarPageData(userId: string) {
  const [tasks, projects, timeBlockRows] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        scheduledAt: { not: null },
        done: false,
      },
      select: {
        id: true,
        name: true,
        done: true,
        count: true,
        checked: true,
        scheduledAt: true,
        projectId: true,
        project: { select: { name: true } },
      },
      orderBy: [{ scheduledAt: "asc" }, { name: "asc" }],
    }),
    prisma.project.findMany({
      where: {
        userId,
        targetDate: { not: null },
        status: ProjectStatus.active,
      },
      select: { id: true, name: true, targetDate: true },
      orderBy: { targetDate: "asc" },
    }),
    prisma.timeBlock.findMany({
      where: {
        userId,
        status: { not: TimeBlockStatus.archived },
      },
      orderBy: [{ date: "asc" }, { startMinute: "asc" }],
    }),
  ]);

  const calendarTasks: CalendarTaskItem[] = tasks.map((task) => ({
    id: task.id,
    name: task.name,
    done: task.done,
    count: task.count,
    checked: task.checked,
    dateKey: dateKeyFromDate(startOfDayLocal(task.scheduledAt!)),
    projectId: task.projectId,
    projectName: task.project?.name ?? null,
  }));

  const calendarDeadlines: CalendarDeadlineItem[] = projects.map((project) => ({
    id: project.id,
    name: project.name,
    dateKey: dateKeyFromDate(startOfDayLocal(project.targetDate!)),
  }));

  const timeBlocks: CalendarTimeBlockItem[] = timeBlockRows.map((row) => {
    const block = timeBlockFromPrisma(row);
    return {
      id: block.id,
      dateKey: block.dateKey,
      startMin: block.startMin,
      endMin: block.endMin,
      description: block.description,
      isEvent: block.isEvent,
      status: block.status,
      color: block.color,
    };
  });

  return { tasks: calendarTasks, deadlines: calendarDeadlines, timeBlocks };
}