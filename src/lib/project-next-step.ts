import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

/** @deprecated Legacy placeholder tasks; removed by migration and reconcile. */
export const DEFINE_NEXT_STEP_TASK_NAME = "define next step";

export async function reconcileProjectNextStep(
  projectId: string,
  userId: string,
) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    select: { nextTaskId: true },
  });
  if (!project) notFound();
  if (!project.nextTaskId) return null;

  const task = await prisma.task.findFirst({
    where: { id: project.nextTaskId, projectId, userId },
    select: { id: true },
  });

  if (task) return task.id;

  await prisma.project.update({
    where: { id: projectId },
    data: { nextTaskId: null },
  });
  return null;
}

export async function clearProjectNextStepForTask(
  projectId: string,
  taskId: string,
) {
  await prisma.project.updateMany({
    where: { id: projectId, nextTaskId: taskId },
    data: { nextTaskId: null },
  });
}