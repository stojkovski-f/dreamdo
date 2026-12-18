import type { ProjectObjectiveItem } from "@/components/ProjectObjectives";
import type { ProjectTaskItem } from "@/components/ProjectTasks";
import type { ProjectUpdateItem } from "@/components/ProjectUpdates";
import type { ObjectiveType } from "@/generated/prisma/enums";
import { reconcileProjectNextStep } from "@/lib/project-next-step";
import { syncRepeatingTasksViewState } from "@/lib/sync-repeating-task-view";
import {
  milestoneFeelingFormValue,
  resolveMilestoneFeelingDisplay,
} from "@/lib/feeling-options";
import { prisma } from "@/lib/prisma";

export function formatUpdateDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function toDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function loadProjectPageData(id: string, userId: string) {
  await reconcileProjectNextStep(id, userId);
  const project = await prisma.project.findFirst({
    where: { id, userId },
    include: {
      nextTask: true,
      updates: { orderBy: { date: "desc" } },
      milestones: {
        orderBy: { createdAt: "desc" },
        include: {
          feeling: { select: { name: true, emoji: true } },
          userFeeling: { select: { name: true, emoji: true } },
        },
      },
      tasks: { orderBy: [{ done: "asc" }, { createdAt: "desc" }] },
      objectives: { orderBy: { createdAt: "desc" } },
    },
  });
  if (project) {
    await syncRepeatingTasksViewState(project.tasks.map((task) => task.id));
    return prisma.project.findFirst({
      where: { id, userId },
      include: {
        nextTask: true,
        updates: { orderBy: { date: "desc" } },
        milestones: {
        orderBy: { createdAt: "desc" },
        include: {
          feeling: { select: { name: true, emoji: true } },
          userFeeling: { select: { name: true, emoji: true } },
        },
      },
        tasks: { orderBy: [{ done: "asc" }, { createdAt: "desc" }] },
        objectives: { orderBy: { createdAt: "desc" } },
      },
    });
  }
  return project;
}

export function mapProjectTask(
  projectId: string,
  task: {
    id: string;
    name: string;
    done: boolean;
    count: number;
    checked: number;
    scheduledAt: Date | null;
    repeating: string;
    repeatingMonthly: boolean;
    repeatingMonthWeeks: string;
  },
): ProjectTaskItem {
  return {
    id: task.id,
    name: task.name,
    done: task.done,
    count: task.count,
    checked: task.checked,
    scheduledAt: task.scheduledAt ? task.scheduledAt.toISOString() : null,
    projectId,
    repeating: task.repeating,
    repeatingMonthly: task.repeatingMonthly,
    repeatingMonthWeeks: task.repeatingMonthWeeks,
  };
}

export function mapProjectTasks(
  projectId: string,
  tasks: {
    id: string;
    name: string;
    done: boolean;
    count: number;
    checked: number;
    scheduledAt: Date | null;
    repeating: string;
    repeatingMonthly: boolean;
    repeatingMonthWeeks: string;
  }[],
): ProjectTaskItem[] {
  return tasks.map((task) => mapProjectTask(projectId, task));
}

export function formatMilestoneDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export type ProjectMilestoneItem = {
  id: string;
  title: string;
  description: string | null;
  isAchievement: boolean;
  createdAt: string;
  feeling: { name: string; emoji: string } | null;
  feelingValue: string;
  identityStatementId: string | null;
};

export function mapProjectMilestones(
  milestones: {
    id: string;
    title: string;
    description: string | null;
    isAchievement: boolean;
    createdAt: Date;
    feelingId: string | null;
    userFeelingId: string | null;
    identityStatementId: string | null;
    feeling: { name: string; emoji: string } | null;
    userFeeling: { name: string; emoji: string } | null;
  }[],
): ProjectMilestoneItem[] {
  return milestones.map((milestone) => ({
    id: milestone.id,
    title: milestone.title,
    description: milestone.description,
    isAchievement: milestone.isAchievement,
    createdAt: formatMilestoneDate(milestone.createdAt),
    feeling: resolveMilestoneFeelingDisplay(milestone),
    feelingValue: milestoneFeelingFormValue(milestone),
    identityStatementId: milestone.identityStatementId,
  }));
}

export function mapProjectUpdates(
  updates: { id: string; comment: string; date: Date }[],
): ProjectUpdateItem[] {
  return updates.map((update) => ({
    id: update.id,
    comment: update.comment,
    date: formatUpdateDate(update.date),
  }));
}

export function mapProjectObjectives(
  objectives: {
    id: string;
    title: string;
    description: string | null;
    type: ObjectiveType;
    percent: number;
    count: number;
    total: number;
    done: boolean;
    createMilestoneWhenReached: boolean;
    feelingId: string | null;
    createdAt: Date;
    updatedAt: Date;
  }[],
): ProjectObjectiveItem[] {
  return objectives.map((objective) => ({
    id: objective.id,
    title: objective.title,
    description: objective.description,
    type: objective.type,
    percent: objective.percent,
    count: objective.count,
    total: objective.total,
    done: objective.done,
    createMilestoneWhenReached: objective.createMilestoneWhenReached,
    feelingId: objective.feelingId,
    createdAt: formatMilestoneDate(objective.createdAt),
    updatedAt: formatUpdateDate(objective.updatedAt),
  }));
}