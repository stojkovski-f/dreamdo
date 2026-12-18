import { ProjectStatusChip } from "@/components/ProjectStatusChip";
import { CollapsibleDescription } from "@/components/CollapsibleDescription";
import { ProjectGoalLine } from "@/components/ProjectGoalLine";
import { ProjectNextStep } from "@/components/ProjectNextStep";
import { ProjectObjectives } from "@/components/ProjectObjectives";
import { ProjectTimelineBar } from "@/components/ProjectTimelineBar";
import { ProjectTasks } from "@/components/ProjectTasks";
import { ProjectUpdates } from "@/components/ProjectUpdates";
import { ProjectMilestonesColumn } from "@/components/ProjectMilestonesColumn";
import { ProjectUpdatesPanel } from "@/components/ProjectUpdatesPanel";
import { requireUser } from "@/lib/auth/require-user";
import { loadFeelingOptions } from "@/lib/feeling-options";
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
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connection();
  const user = await requireUser();
  const [project, feelings, identityStatements] = await Promise.all([
    loadProjectPageData(id, user.id),
    loadFeelingOptions(),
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

  return (
    <div className="flex w-full items-start gap-6 px-8 pt-4 pb-16">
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
        />
        <ProjectObjectives
          projectId={project.id}
          objectives={mapProjectObjectives(project.objectives)}
          feelings={feelings}
        />
        <ProjectTasks
          projectId={project.id}
          tasks={otherTasks}
          nextTaskId={nextTaskId}
        />
      </div>
      <div className="flex min-w-0 flex-1 items-stretch gap-6">
        <ProjectMilestonesColumn
          projectId={project.id}
          projectStartedLabel={formatMilestoneDate(projectStartedAt)}
          milestones={mapProjectMilestones(project.milestones)}
          feelings={feelings}
          identityStatements={identityStatements}
        />
        <ProjectUpdatesPanel>
          <ProjectUpdates
            projectId={project.id}
            updates={mapProjectUpdates(project.updates)}
            variant="panel"
          />
        </ProjectUpdatesPanel>
      </div>
    </div>
  );
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense>
      <ProjectDetail params={params} />
    </Suspense>
  );
}