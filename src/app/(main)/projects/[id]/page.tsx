import { ProjectStatusChip } from "@/components/ProjectStatusChip";
import { CollapsibleDescription } from "@/components/CollapsibleDescription";
import { ProjectGoalLine } from "@/components/ProjectGoalLine";
import { ProjectNextStep } from "@/components/ProjectNextStep";
import { ProjectObjectives } from "@/components/ProjectObjectives";
import { ProjectTimelineBar } from "@/components/ProjectTimelineBar";
import { ProjectTasks } from "@/components/ProjectTasks";
import { ProjectMilestonesColumn } from "@/components/ProjectMilestonesColumn";
import { ProjectRightRail } from "@/components/ProjectRightRail";
import { requireUser } from "@/lib/auth/require-user";
import {
  loadFeelingOptions,
  loadMilestoneFeelingOptions,
} from "@/lib/feeling-options";
import { loadIdentityStatementOptions } from "@/lib/identity-options";
import {
  formatMilestoneDate,
  loadProjectPageData,
  mapProjectMilestones,
  mapProjectObjectives,
  mapProjectTask,
  mapProjectTasks,
  mapProjectUpdates,
} from "@/lib/project-page-data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

async function ProjectDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ task?: string }>;
}) {
  const [{ id }, { task: focusTaskId }] = await Promise.all([
    params,
    searchParams,
  ]);
  await connection();
  const user = await requireUser();
  const [project, catalogFeelings, milestoneFeelings, identityStatements] =
    await Promise.all([
      loadProjectPageData(id, user.id),
      loadFeelingOptions(),
      loadMilestoneFeelingOptions(user.id),
      loadIdentityStatementOptions(user.id),
    ]);
  if (!project) notFound();

  const nowIso = new Date().toISOString();
  const nextTaskId = project.nextTaskId;
  const nextTask =
    nextTaskId && project.nextTask
      ? mapProjectTask(project.id, project.nextTask)
      : null;
  const otherTasks = mapProjectTasks(project.id, project.tasks).filter(
    (task) => nextTaskId === null || task.id !== nextTaskId,
  );

  const projectStartedAt = project.startDate ?? project.createdAt;

  const milestoneProps = {
    projectId: project.id,
    projectStartedLabel: formatMilestoneDate(projectStartedAt),
    milestones: mapProjectMilestones(project.milestones),
    feelings: milestoneFeelings,
    identityStatements: identityStatements,
  };

  return (
    <div className="flex w-full flex-col items-start gap-8 px-4 pt-4 pb-16 md:px-8 min-[1270px]:flex-row min-[1270px]:gap-6">
      <div className="flex w-full min-w-0 max-w-xl shrink-0 flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <ProjectStatusChip status={project.status} />
          <Link
            href={`/projects/${project.id}/edit`}
            className="text-sm text-zinc-500 underline-offset-2 hover:text-foreground hover:underline"
          >
            edit project
          </Link>
        </div>
        <ProjectGoalLine goal={project.goal} />
        {project.targetDate ? (
          <ProjectTimelineBar
            createdAt={(project.startDate ?? project.createdAt).toISOString()}
            targetDate={project.targetDate.toISOString()}
            nowIso={nowIso}
          />
        ) : null}
        {project.description?.trim() ? (
          <CollapsibleDescription text={project.description} />
        ) : null}
        <ProjectNextStep
          projectId={project.id}
          nextTaskId={nextTaskId}
          task={nextTask}
          initialFocusTaskId={
            nextTask && focusTaskId === nextTask.id ? focusTaskId : null
          }
        />
        <ProjectObjectives
          projectId={project.id}
          objectives={mapProjectObjectives(project.objectives)}
          feelings={catalogFeelings}
        />
        <ProjectTasks
          projectId={project.id}
          tasks={otherTasks}
          nextTaskId={nextTaskId}
          focusTaskId={
            nextTask && focusTaskId === nextTask.id ? null : (focusTaskId ?? null)
          }
        />
        <div className="min-[1270px]:hidden">
          <ProjectMilestonesColumn {...milestoneProps} placement="main" />
        </div>
      </div>
      <ProjectRightRail
        projectId={project.id}
        updates={mapProjectUpdates(project.updates)}
        milestones={
          <ProjectMilestonesColumn {...milestoneProps} placement="rail" />
        }
      />
    </div>
  );
}

export default function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ task?: string }>;
}) {
  return (
    <Suspense>
      <ProjectDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}