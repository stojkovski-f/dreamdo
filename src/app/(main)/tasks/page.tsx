import { TaskSection, type ProjectTaskItem } from "@/components/ProjectTasks";
import {
  ensureGeneralTasksProject,
  GENERAL_TASKS_PROJECT_NAME,
} from "@/lib/general-tasks-project";
import { requireUser } from "@/lib/auth/require-user";
import { syncRepeatingTasksViewState } from "@/lib/sync-repeating-task-view";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";
import { Suspense } from "react";

function toItem(task: {
  id: string;
  name: string;
  done: boolean;
  count: number;
  checked: number;
  scheduledAt: Date | null;
  projectId: string | null;
  repeating: string;
  repeatingMonthly: boolean;
  repeatingMonthWeeks: string;
}): ProjectTaskItem {
  return {
    id: task.id,
    name: task.name,
    done: task.done,
    count: task.count,
    checked: task.checked,
    scheduledAt: task.scheduledAt ? task.scheduledAt.toISOString() : null,
    projectId: task.projectId,
    repeating: task.repeating,
    repeatingMonthly: task.repeatingMonthly,
    repeatingMonthWeeks: task.repeatingMonthWeeks,
  };
}

async function AllTasks() {
  await connection();
  const user = await requireUser();
  const generalProject = await ensureGeneralTasksProject(user.id);

  const tasks = await prisma.task.findMany({
    where: { project: { userId: user.id } },
    include: { project: { select: { id: true, name: true } } },
    orderBy: [{ done: "asc" }, { createdAt: "asc" }],
  });

  await syncRepeatingTasksViewState(tasks.map((task) => task.id));

  const tasksForDisplay = await prisma.task.findMany({
    where: { project: { userId: user.id } },
    include: { project: { select: { id: true, name: true } } },
    orderBy: [{ done: "asc" }, { createdAt: "asc" }],
  });

  const groups = new Map<
    string,
    { id: string; name: string; tasks: ProjectTaskItem[] }
  >();

  groups.set(generalProject.id, {
    id: generalProject.id,
    name: generalProject.name,
    tasks: [],
  });

  for (const task of tasksForDisplay) {
    const project = task.project ?? {
      id: generalProject.id,
      name: generalProject.name,
    };
    const group = groups.get(project.id) ?? {
      id: project.id,
      name: project.name,
      tasks: [],
    };
    group.tasks.push(toItem(task));
    groups.set(project.id, group);
  }

  const projects = [...groups.values()].sort((a, b) => {
    if (a.name === GENERAL_TASKS_PROJECT_NAME) return -1;
    if (b.name === GENERAL_TASKS_PROJECT_NAME) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="flex max-w-xl flex-col gap-8">
      {projects.map((group) => (
        <section key={group.id}>
          <h2 className="border-b border-black/10 pb-2 text-base font-semibold tracking-tight dark:border-white/10">
            {group.name}
          </h2>
          <TaskSection projectId={group.id} tasks={group.tasks} />
        </section>
      ))}
    </div>
  );
}

export default function TasksPage() {
  return (
    <div className="px-8 pt-10 pb-16">
      <Suspense>
        <AllTasks />
      </Suspense>
    </div>
  );
}