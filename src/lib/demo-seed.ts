import { ObjectiveType, ProjectStatus } from "@/generated/prisma/enums";
import { ensureDefaultFeelings } from "@/lib/default-feelings";
import { GENERAL_TASKS_PROJECT_NAME } from "@/lib/general-tasks-project";
import { prisma } from "@/lib/prisma";
import { startOfIsoWeek } from "@/lib/task-repeating";

export async function seedDemoUser(userId: string) {
  const existingProjects = await prisma.project.count({ where: { userId } });
  if (existingProjects > 0) return;

  await ensureDefaultFeelings();
  const feelings = await prisma.feeling.findMany({
    orderBy: { sortOrder: "asc" },
    take: 3,
    select: { id: true },
  });
  const proud = feelings[0]?.id ?? null;
  const calm = feelings[1]?.id ?? null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const general = await prisma.project.create({
    data: {
      userId,
      name: GENERAL_TASKS_PROJECT_NAME,
      status: ProjectStatus.idle,
    },
  });

  const novel = await prisma.project.create({
    data: {
      userId,
      name: "Write the novel draft",
      description: "A personal creative project — 30 minutes most days.",
      status: ProjectStatus.active,
      isPrio: true,
      startDate: today,
      targetDate: nextWeek,
      goal: "Finish a rough first draft",
    },
  });

  const fitness = await prisma.project.create({
    data: {
      userId,
      name: "Morning movement",
      status: ProjectStatus.active,
      isPrio: false,
      startDate: today,
    },
  });

  const nextTask = await prisma.task.create({
    data: {
      name: "Outline chapter 3",
      projectId: novel.id,
      userId,
      count: 1,
    },
  });

  await prisma.project.update({
    where: { id: novel.id },
    data: { nextTaskId: nextTask.id },
  });

  await prisma.task.createMany({
    data: [
      {
        name: "Read for 20 minutes",
        projectId: novel.id,
        userId,
        scheduledAt: today,
        count: 1,
      },
      {
        name: "Morning walk",
        projectId: fitness.id,
        userId,
        repeating: "xoxoxox",
        repeatingWeekStart: startOfIsoWeek(new Date()),
        count: 3,
        checked: 1,
      },
      {
        name: "Inbox zero (personal)",
        projectId: general.id,
        userId,
        scheduledAt: nextWeek,
        count: 1,
      },
    ],
  });

  await prisma.projectUpdate.createMany({
    data: [
      {
        projectId: novel.id,
        comment: "project status updated from idle to active",
        date: new Date(),
      },
      { projectId: novel.id, comment: "Outlined chapter 2 — momentum feels real." },
    ],
  });

  await prisma.milestone.create({
    data: {
      projectId: novel.id,
      title: "Chapter 2 outlined",
      description: "Structure is clear enough to draft.",
      feelingId: proud,
      isAchievement: true,
    },
  });

  await prisma.objective.create({
    data: {
      projectId: novel.id,
      title: "Draft progress",
      type: ObjectiveType.percent,
      percent: 35,
      feelingId: calm,
      createMilestoneWhenReached: true,
    },
  });

  await prisma.identityStatement.create({
    data: {
      userId,
      iam: "a writer who shows up",
      because: "daily pages compound into a book",
      when: "I protect a morning block",
    },
  });
}