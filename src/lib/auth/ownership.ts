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
      userId,
    },
  });
  if (!task) notFound();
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

export async function assertIdentityStatementAccess(
  identityStatementId: string,
  userId: string,
) {
  const statement = await prisma.identityStatement.findFirst({
    where: { id: identityStatementId, userId },
    select: { id: true },
  });
  if (!statement) notFound();
  return statement;
}

export async function assertDreamAccess(dreamId: string, userId: string) {
  const dream = await prisma.dream.findFirst({
    where: { id: dreamId, userId },
    select: { id: true },
  });
  if (!dream) notFound();
  return dream;
}

export async function assertObjectiveAccess(objectiveId: string, userId: string) {
  const objective = await prisma.objective.findFirst({
    where: { id: objectiveId, project: { userId } },
    select: { id: true, projectId: true },
  });
  if (!objective) notFound();
  return objective;
}