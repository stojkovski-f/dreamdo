import { ProjectStatus } from "@/generated/prisma/enums";
import { dateKeyFromDate, startOfDayLocal } from "@/lib/calendar-dates";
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

export async function loadCalendarPageData(userId: string) {
  const [tasks, projects] = await Promise.all([
    prisma.task.findMany({
      where: {
        scheduledAt: { not: null },
        done: false,
        project: { userId },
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

  return { tasks: calendarTasks, deadlines: calendarDeadlines };
}