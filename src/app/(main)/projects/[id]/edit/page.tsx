import { updateProject } from "@/app/projects/actions";
import { ProjectForm } from "@/components/ProjectForm";
import { ProjectTasks } from "@/components/ProjectTasks";
import { ProjectUpdates } from "@/components/ProjectUpdates";
import { ProjectUpdatesPanel } from "@/components/ProjectUpdatesPanel";
import { requireUser } from "@/lib/auth/require-user";
import {
  loadProjectPageData,
  mapProjectTasks,
  mapProjectUpdates,
  toDateInput,
} from "@/lib/project-page-data";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

async function ProjectEditor({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connection();
  const user = await requireUser();
  const project = await loadProjectPageData(id, user.id);
  if (!project) notFound();

  const nextTaskId = project.nextTaskId;
  const otherTasks = mapProjectTasks(project.id, project.tasks).filter(
    (task) => nextTaskId === null || task.id !== nextTaskId,
  );

  return (
    <div className="flex items-start justify-between gap-8 px-8 pt-4 pb-16">
      <div className="flex min-w-0 max-w-xl flex-1 flex-col gap-5">
        <ProjectTasks
          projectId={project.id}
          tasks={otherTasks}
          nextTaskId={nextTaskId}
        />
        <ProjectForm
          key={project.updatedAt.toISOString()}
          action={updateProject.bind(null, project.id)}
          discardHref={`/projects/${project.id}`}
          className="flex min-w-0 flex-col gap-5"
          values={{
            name: project.name,
            goal: project.goal ?? "",
            description: project.description ?? "",
            status: project.status,
            startDate: toDateInput(project.startDate ?? project.createdAt),
            targetDate: project.targetDate ? toDateInput(project.targetDate) : "",
            isPrio: project.isPrio,
          }}
        />
      </div>
      <ProjectUpdatesPanel>
        <ProjectUpdates
          projectId={project.id}
          updates={mapProjectUpdates(project.updates)}
          variant="panel"
        />
      </ProjectUpdatesPanel>
    </div>
  );
}

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense>
      <ProjectEditor params={params} />
    </Suspense>
  );
}