import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export async function assertProjectAccess(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });
  if (!project) notFound();
  return project;
}

export async function assertFeelingAccess(feelingId: string) {
  const feeling = await prisma.feeling.findUnique({
    where: { id: feelingId },
    select: { id: true },
  });
  return feeling?.id ?? null;
}

export async function assertTaskAccess(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      OR: [
        { project: { userId } },
        { projectId: null },
      ],
    },
  });
  if (!task) notFound();
  if (task.projectId) {
    await assertProjectAccess(task.projectId, userId);
  }
  return task;
}

export async function assertMilestoneAccess(milestoneId: string, userId: string) {
  const milestone = await prisma.milestone.findFirst({
    where: { id: milestoneId, project: { userId } },
    select: { id: true, projectId: true },
  });
  if (!milestone) notFound();
  return milestone;
}

export async function assertObjectiveAccess(objectiveId: string, userId: string) {
  const objective = await prisma.objective.findFirst({
    where: { id: objectiveId, project: { userId } },
    select: { id: true, projectId: true },
  });
  if (!objective) notFound();
  return objective;
}