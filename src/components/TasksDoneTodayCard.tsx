import { HomeAgendaList } from "@/components/HomeAgendaList";
import type { ProjectTaskItem } from "@/components/ProjectTasks";
import { requireUser } from "@/lib/auth/require-user";
import { findTimeBlocksForDay } from "@/lib/time-block.server";
import { findTasksDoneToday } from "@/lib/tasks-for-today";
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

export async function TasksDoneTodayCard() {
  await connection();
  const user = await requireUser();
  const today = new Date();
  const [tasks, attendedBlocks] = await Promise.all([
    findTasksDoneToday(user.id),
    findTimeBlocksForDay(user.id, today, "attended"),
  ]);
  if (tasks.length === 0 && attendedBlocks.length === 0) return null;

  const items = tasks.map(toItem);

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Tasks Done Today</h2>
      <HomeAgendaList
        tasks={items}
        timeBlocks={attendedBlocks}
        timeBlockVariant="done"
      />
    </section>
  );
}