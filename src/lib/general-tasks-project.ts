import { ProjectStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export const GENERAL_TASKS_PROJECT_NAME = "General Tasks";

export async function ensureGeneralTasksProject(userId: string) {
  let project = await prisma.project.findFirst({
    where: { name: GENERAL_TASKS_PROJECT_NAME, userId },
  });

  if (!project) {
    project = await prisma.project.create({
      data: {
        name: GENERAL_TASKS_PROJECT_NAME,
        status: ProjectStatus.idle,
        userId,
      },
    });
  }

  await prisma.task.updateMany({
    where: { projectId: null },
    data: { projectId: project.id },
  });

  return project;
}