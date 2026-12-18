import { TaskRows, type ProjectTaskItem } from "@/components/ProjectTasks";
import { requireUser } from "@/lib/auth/require-user";
import { findTasksTodoToday } from "@/lib/tasks-for-today";
import { connection } from "next/server";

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

export async function TodayCard() {
  await connection();
  const user = await requireUser();
  const tasks = await findTasksTodoToday(user.id);
  const items = tasks.map(toItem);

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">To-do Today</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">No tasks scheduled for today.</p>
      ) : (
        <TaskRows tasks={items} editableNames />
      )}
    </section>
  );
}