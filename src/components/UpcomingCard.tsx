import { HomeAgendaList } from "@/components/HomeAgendaList";
import type { ProjectTaskItem } from "@/components/ProjectTasks";
import { requireUser } from "@/lib/auth/require-user";
import { findTimeBlocksUpcoming } from "@/lib/time-block.server";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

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

export async function UpcomingCard() {
  await connection();
  const user = await requireUser();
  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const end = new Date(today);
  end.setDate(end.getDate() + 8);

  const [tasks, timeBlocks] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId: user.id,
        scheduledAt: {
          gte: tomorrow,
          lt: end,
        },
      },
      orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
      take: 10,
    }),
    findTimeBlocksUpcoming(user.id, today),
  ]);

  const items = tasks.map(toItem);

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Upcoming</h2>
      {items.length === 0 && timeBlocks.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">
          No upcoming tasks or events
        </p>
      ) : (
        <HomeAgendaList
          tasks={items}
          timeBlocks={timeBlocks}
          timeBlockVariant="upcoming"
        />
      )}
    </section>
  );
}