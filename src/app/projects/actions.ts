"use server";

import { ObjectiveType, ProjectStatus } from "@/generated/prisma/enums";
import { ensureGeneralTasksProject } from "@/lib/general-tasks-project";
import { clearProjectNextStepForTask } from "@/lib/project-next-step";
import {
  EMPTY_REPEAT_PATTERN,
  encodeRepeatingMonthWeeks,
  isRepeatingPattern,
  isValidRepeatingPattern,
  isRepeatingDueToday,
  markRepeatingDoneOn,
  markRepeatingPendingOn,
  startOfIsoWeek,
} from "@/lib/task-repeating";
import { syncTaskRepeatingWeek } from "@/lib/ensure-task-repeating-week";
import { isObjectiveReached } from "@/lib/objective-reached";
import { syncRepeatingTaskViewState } from "@/lib/sync-repeating-task-view";
import {
  assertFeelingAccess,
  resolveMilestoneFeelingFromForm,
  assertIdentityStatementAccess,
  assertMilestoneAccess,
  assertObjectiveAccess,
  assertProjectAccess,
  assertTaskAccess,
} from "@/lib/auth/ownership";
import { requireUserForAction } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { refresh, revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";

const statuses = new Set<string>(Object.values(ProjectStatus));

export async function getProjectName(id: string) {
  const user = await requireUserForAction();
  const project = await prisma.project.findFirst({
    where: { id, userId: user.id },
    select: { name: true },
  });
  return project?.name ?? null;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function parseTargetDate(value: string) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function readProject(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return null;

  const statusValue = String(formData.get("status") ?? ProjectStatus.idle);
  const status = statuses.has(statusValue)
    ? (statusValue as ProjectStatus)
    : ProjectStatus.idle;
  const goal = String(formData.get("goal") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  return {
    name,
    goal: goal || null,
    description: description || null,
    status,
    isPrio: formData.get("isPrio") === "on",
    startDate: parseTargetDate(String(formData.get("startDate") ?? "")),
    targetDate: parseTargetDate(String(formData.get("targetDate") ?? "")),
  };
}

export async function createProject(formData: FormData) {
  const user = await requireUserForAction();
  const data = readProject(formData);
  if (!data) return;

  await prisma.project.create({ data: { ...data, userId: user.id } });

  revalidatePath("/", "layout");
  revalidatePath("/projects/[id]", "page");
  refresh();
  redirect("/projects");
}

async function recordProjectUpdate(projectId: string, comment: string) {
  await prisma.projectUpdate.create({
    data: { comment, projectId, date: new Date() },
  });
}

async function recordTaskDoneProjectUpdate(projectId: string, taskName: string) {
  const comment = `done: ${taskName.trim()}`;
  if (!comment || comment === "done:") return;

  const now = new Date();
  const start = startOfDay(now);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const existingToday = await prisma.projectUpdate.findFirst({
    where: {
      projectId,
      comment,
      date: { gte: start, lt: end },
    },
    select: { id: true },
  });
  if (existingToday) return;

  await recordProjectUpdate(projectId, comment);
}

export async function updateProject(id: string, formData: FormData) {
  const user = await requireUserForAction();
  const data = readProject(formData);
  if (!data) return;

  const existing = await assertProjectAccess(id, user.id);

  await prisma.project.update({ where: { id }, data });

  if (existing.status !== data.status) {
    await recordProjectUpdate(
      id,
      `project status updated from ${existing.status} to ${data.status}`,
    );
  }

  revalidatePath("/", "layout");
  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  revalidatePath(`/projects/${id}/edit`);
  revalidatePath("/projects/[id]", "page");
  revalidatePath("/projects/[id]/edit", "page");
  refresh();
  redirect(`/projects/${id}`);
}

export async function createProjectUpdate(projectId: string, formData: FormData) {
  const user = await requireUserForAction();
  const comment = String(formData.get("comment") ?? "").trim();
  if (!comment) return;

  await assertProjectAccess(projectId, user.id);

  await recordProjectUpdate(projectId, comment);

  revalidateProject(projectId);
}

export async function deleteProjectUpdate(updateId: string) {
  const user = await requireUserForAction();
  const update = await prisma.projectUpdate.findFirst({
    where: { id: updateId, project: { userId: user.id } },
    select: { id: true, projectId: true },
  });
  if (!update) notFound();

  await prisma.projectUpdate.delete({ where: { id: update.id } });
  revalidateProject(update.projectId);
}

async function readMilestoneForm(formData: FormData, userId: string) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return null;

  const description = String(formData.get("description") ?? "").trim();
  const isAchievement = formData.get("isAchievement") === "on";
  const feelingFields = await resolveMilestoneFeelingFromForm(
    String(formData.get("feelingId") ?? ""),
    userId,
  );

  const identityStatementIdRaw = String(
    formData.get("identityStatementId") ?? "",
  ).trim();
  let identityStatementId: string | null = null;
  if (identityStatementIdRaw) {
    await assertIdentityStatementAccess(identityStatementIdRaw, userId);
    identityStatementId = identityStatementIdRaw;
  }

  return {
    title,
    description: description || null,
    isAchievement,
    feelingId: feelingFields.feelingId,
    userFeelingId: feelingFields.userFeelingId,
    identityStatementId,
  };
}

export async function createMilestone(projectId: string, formData: FormData) {
  const user = await requireUserForAction();
  const data = await readMilestoneForm(formData, user.id);
  if (!data) return;

  await assertProjectAccess(projectId, user.id);

  await prisma.milestone.create({
    data: {
      ...data,
      projectId,
    },
  });

  await recordProjectUpdate(projectId, data.title);

  revalidateProject(projectId);
  revalidatePath("/milestones");
}

export async function updateMilestone(id: string, formData: FormData) {
  const user = await requireUserForAction();
  const data = await readMilestoneForm(formData, user.id);
  if (!data) return;

  const milestone = await assertMilestoneAccess(id, user.id);

  await prisma.milestone.update({
    where: { id },
    data,
  });

  revalidateProject(milestone.projectId);
  revalidatePath("/milestones");
}

export async function deleteMilestone(id: string) {
  const user = await requireUserForAction();
  const milestone = await assertMilestoneAccess(id, user.id);

  await prisma.milestone.delete({ where: { id } });

  revalidateProject(milestone.projectId);
  revalidatePath("/milestones");
}

function revalidateProject(projectId: string) {
  revalidatePath("/", "layout");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/edit`);
  revalidatePath("/projects/[id]", "page");
  revalidatePath("/projects/[id]/edit", "page");
  refresh();
}

const defaultTaskName = "click me to edit task description";
const defaultNextStepTaskName = "Define next step for this project.";

export async function createTask(projectId: string, formData: FormData) {
  const user = await requireUserForAction();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  await assertProjectAccess(projectId, user.id);

  await prisma.task.create({
    data: { name, projectId, userId: user.id, count: 1 },
  });

  revalidateProject(projectId);
}

export async function createTaskQuick(projectId: string | null) {
  const user = await requireUserForAction();
  let resolvedProjectId = projectId;
  if (!resolvedProjectId) {
    const general = await ensureGeneralTasksProject(user.id);
    resolvedProjectId = general.id;
  } else {
    await assertProjectAccess(resolvedProjectId, user.id);
  }

  await prisma.task.create({
    data: {
      name: defaultTaskName,
      projectId: resolvedProjectId,
      userId: user.id,
      count: 1,
    },
  });

  await refreshTask(resolvedProjectId);
}

export async function createTaskAsNextStep(projectId: string) {
  const user = await requireUserForAction();
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: user.id },
    select: { id: true, nextTaskId: true },
  });
  if (!project) notFound();
  if (project.nextTaskId) {
    throw new Error("Next step is already defined.");
  }

  const task = await prisma.task.create({
    data: {
      name: defaultNextStepTaskName,
      projectId,
      userId: user.id,
      count: 1,
    },
  });

  await prisma.project.update({
    where: { id: projectId },
    data: { nextTaskId: task.id },
  });

  await refreshTask(projectId);
  return { id: task.id };
}

export async function updateTaskName(id: string, name: string) {
  const user = await requireUserForAction();
  const trimmed = name.trim();
  if (!trimmed) return;

  const task = await assertTaskAccess(id, user.id);

  if (task.name === trimmed) return;

  await prisma.task.update({
    where: { id },
    data: { name: trimmed },
  });

  await refreshTask(task.projectId);
}

async function refreshTask(projectId: string | null) {
  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath("/repeating");
  if (projectId) revalidateProject(projectId);
  else refresh();
}

export async function setTaskChecked(id: string, checked: number) {
  const user = await requireUserForAction();
  await syncTaskRepeatingWeek(id);
  const task = await assertTaskAccess(id, user.id);

  const next = Math.max(0, Math.min(task.count, Math.trunc(checked)));
  const done = next >= task.count;
  const justCompleted = done && !task.done;
  const now = new Date();

  if (
    isRepeatingPattern(task.repeating) &&
    isRepeatingDueToday(task.repeating, now, {
      repeatingMonthly: task.repeatingMonthly,
      repeatingMonthWeeks: task.repeatingMonthWeeks,
    })
  ) {
    const repeating = done
      ? markRepeatingDoneOn(task.repeating, now)
      : markRepeatingPendingOn(task.repeating, now);

    await prisma.task.update({
      where: { id },
      data: {
        checked: done ? task.count : next,
        done,
        repeating,
        repeatingWeekStart: startOfIsoWeek(now),
      },
    });

    if (justCompleted && task.projectId) {
      await clearProjectNextStepForTask(task.projectId, task.id);
      await recordTaskDoneProjectUpdate(task.projectId, task.name);
    }

    await refreshTask(task.projectId);
    return;
  }

  await prisma.task.update({
    where: { id },
    data: { checked: next, done },
  });

  if (justCompleted && task.projectId) {
    await clearProjectNextStepForTask(task.projectId, task.id);
    await recordTaskDoneProjectUpdate(task.projectId, task.name);
  }

  await refreshTask(task.projectId);
}

export async function addTaskCount(id: string) {
  const user = await requireUserForAction();
  const task = await assertTaskAccess(id, user.id);

  const count = task.count + 1;
  await prisma.task.update({
    where: { id },
    data: { count, done: task.checked >= count },
  });

  await refreshTask(task.projectId);
}

export async function reduceTaskCount(id: string) {
  const user = await requireUserForAction();
  const task = await assertTaskAccess(id, user.id);
  if (task.count <= 1) return;

  const count = task.count - 1;
  const checked = Math.min(task.checked, count);
  await prisma.task.update({
    where: { id },
    data: { count, checked, done: checked >= count },
  });

  await refreshTask(task.projectId);
}

export async function setTaskScheduledToday(id: string) {
  const user = await requireUserForAction();
  const task = await assertTaskAccess(id, user.id);
  if (task.scheduledAt) return;

  await prisma.task.update({
    where: { id },
    data: { scheduledAt: startOfDay(new Date()) },
  });

  await refreshTask(task.projectId);
}

export async function updateTaskScheduledAt(id: string, dateValue: string) {
  const user = await requireUserForAction();
  const scheduledAt = parseTargetDate(dateValue);
  if (!scheduledAt) return;

  const task = await assertTaskAccess(id, user.id);

  const next = startOfDay(scheduledAt);
  if (task.scheduledAt && startOfDay(task.scheduledAt).getTime() === next.getTime()) {
    return;
  }

  await prisma.task.update({
    where: { id },
    data: { scheduledAt: next },
  });

  await refreshTask(task.projectId);
}

export async function clearTaskScheduledAt(id: string) {
  const user = await requireUserForAction();
  const task = await assertTaskAccess(id, user.id);
  if (!task.scheduledAt) return;

  await prisma.task.update({
    where: { id },
    data: { scheduledAt: null },
  });

  await refreshTask(task.projectId);
}

export async function updateTaskRepeating(id: string, pattern: string) {
  await updateTaskRepeatingSchedule(id, { pattern });
}

export async function updateTaskRepeatingSchedule(
  id: string,
  payload: {
    pattern: string;
    repeatingMonthly?: boolean;
    repeatingMonthWeeks?: boolean[];
  },
) {
  const user = await requireUserForAction();
  await syncTaskRepeatingWeek(id);

  const repeating = isValidRepeatingPattern(payload.pattern)
    ? payload.pattern
    : EMPTY_REPEAT_PATTERN;

  const task = await assertTaskAccess(id, user.id);

  const repeatingMonthly = payload.repeatingMonthly ?? task.repeatingMonthly;
  const repeatingMonthWeeks =
    payload.repeatingMonthWeeks !== undefined
      ? encodeRepeatingMonthWeeks(payload.repeatingMonthWeeks)
      : task.repeatingMonthWeeks;

  if (
    task.repeating === repeating &&
    task.repeatingMonthly === repeatingMonthly &&
    task.repeatingMonthWeeks === repeatingMonthWeeks
  ) {
    return;
  }

  await prisma.task.update({
    where: { id },
    data: {
      repeating,
      repeatingMonthly,
      repeatingMonthWeeks,
      repeatingWeekStart: isRepeatingPattern(repeating)
        ? startOfIsoWeek(new Date())
        : null,
    },
  });

  await syncRepeatingTaskViewState(id);
  await refreshTask(task.projectId);
}

export async function setTaskAsNextStep(taskId: string) {
  const user = await requireUserForAction();
  const task = await assertTaskAccess(taskId, user.id);
  if (!task.projectId) return;

  await prisma.project.update({
    where: { id: task.projectId },
    data: { nextTaskId: task.id },
  });

  await refreshTask(task.projectId);
}

export async function deleteTask(id: string) {
  const user = await requireUserForAction();
  const task = await assertTaskAccess(id, user.id);

  await prisma.task.delete({ where: { id } });
  await refreshTask(task.projectId);
}

const objectiveTypes = new Set<string>(Object.values(ObjectiveType));

const defaultObjectiveTitle = "Click to edit objective";

function readIntField(
  value: FormDataEntryValue | null,
  min: number,
  max: number,
  fallback: number,
) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

async function readObjectiveForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const type = String(formData.get("type") ?? ObjectiveType.percent);
  if (!title) return null;
  if (!objectiveTypes.has(type)) return null;

  const percent = readIntField(formData.get("percent"), 0, 100, 0);
  const count = readIntField(formData.get("count"), 0, 1_000_000, 0);
  const total = readIntField(formData.get("total"), 0, 1_000_000, 0);
  const done = formData.get("done") === "on";
  const createMilestoneWhenReached =
    formData.get("createMilestoneWhenReached") === "on";
  const feelingIdRaw = String(formData.get("feelingId") ?? "").trim();
  let feelingId: string | null = null;
  if (feelingIdRaw) {
    feelingId = await assertFeelingAccess(feelingIdRaw);
  }

  return {
    title,
    description: description || null,
    type: type as ObjectiveType,
    percent,
    count,
    total,
    done,
    createMilestoneWhenReached,
    feelingId,
  };
}

async function maybeCreateMilestoneFromObjective(id: string) {
  const objective = await prisma.objective.findUnique({
    where: { id },
  });
  if (!objective) return;
  if (!objective.createMilestoneWhenReached || objective.milestoneCreated) {
    return;
  }
  if (
    !isObjectiveReached({
      type: objective.type,
      percent: objective.percent,
      count: objective.count,
      total: objective.total,
      done: objective.done,
    })
  ) {
    return;
  }

  await prisma.milestone.create({
    data: {
      title: objective.title,
      description: objective.description,
      projectId: objective.projectId,
      isAchievement: false,
      feelingId: objective.feelingId,
    },
  });

  await recordProjectUpdate(objective.projectId, objective.title);

  await prisma.objective.update({
    where: { id: objective.id },
    data: { milestoneCreated: true },
  });

  revalidateProject(objective.projectId);
  revalidatePath("/milestones");
}

export async function createObjective(projectId: string) {
  const user = await requireUserForAction();
  await assertProjectAccess(projectId, user.id);

  await prisma.objective.create({
    data: {
      projectId,
      title: defaultObjectiveTitle,
      type: ObjectiveType.percent,
      percent: 0,
    },
  });

  revalidateProject(projectId);
}

export async function updateObjective(id: string, formData: FormData) {
  const user = await requireUserForAction();
  const data = await readObjectiveForm(formData);
  if (!data) return;

  const objective = await assertObjectiveAccess(id, user.id);

  await prisma.objective.update({
    where: { id },
    data,
  });

  await maybeCreateMilestoneFromObjective(id);
  revalidateProject(objective.projectId);
}

export async function markObjectiveDone(id: string) {
  const user = await requireUserForAction();
  const objective = await prisma.objective.findFirst({
    where: { id, project: { userId: user.id } },
    select: { projectId: true, done: true },
  });
  if (!objective) notFound();
  if (objective.done) return;

  await prisma.objective.update({
    where: { id },
    data: { done: true },
  });

  await maybeCreateMilestoneFromObjective(id);
  revalidateProject(objective.projectId);
}

export async function markObjectiveNotDone(id: string) {
  const user = await requireUserForAction();
  const objective = await prisma.objective.findFirst({
    where: { id, project: { userId: user.id } },
    select: { projectId: true, done: true },
  });
  if (!objective) notFound();
  if (!objective.done) return;

  await prisma.objective.update({
    where: { id },
    data: { done: false },
  });

  revalidateProject(objective.projectId);
}

export async function deleteObjective(id: string) {
  const user = await requireUserForAction();
  const objective = await assertObjectiveAccess(id, user.id);

  await prisma.objective.delete({ where: { id } });
  revalidateProject(objective.projectId);
}
