import {
  RepeatingTasksTable,
  type RepeatingTaskRow,
} from "@/components/RepeatingTasksTable";
import { syncAllRepeatingTasksForDisplay } from "@/lib/ensure-task-repeating-week";
import { syncRepeatingTasksViewState } from "@/lib/sync-repeating-task-view";
import { isRepeatingPattern } from "@/lib/task-repeating";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";
import { Suspense } from "react";

async function RepeatingTasks() {
  await connection();
  const user = await requireUser();
  await syncAllRepeatingTasksForDisplay(user.id);
  const repeatingIds = (
    await prisma.task.findMany({
      where: { repeating: { not: "-------" }, project: { userId: user.id } },
      select: { id: true },
    })
  ).map((task) => task.id);
  await syncRepeatingTasksViewState(repeatingIds);
  const tasks = await prisma.task.findMany({
    where: { project: { userId: user.id } },
    include: {
      project: { select: { id: true, name: true } },
    },
    orderBy: [{ project: { name: "asc" } }, { name: "asc" }],
  });

  const rows: RepeatingTaskRow[] = tasks
    .filter((task) => isRepeatingPattern(task.repeating))
    .map((task) => ({
      id: task.id,
      name: task.name,
      projectId: task.project?.id ?? task.projectId,
      projectName: task.project?.name ?? null,
      repeating: task.repeating,
      repeatingMonthly: task.repeatingMonthly,
      repeatingMonthWeeks: task.repeatingMonthWeeks,
    }));

  return <RepeatingTasksTable rows={rows} />;
}

export default function RepeatingPage() {
  return (
    <div className="px-8 pt-10 pb-16">
      <h1 className="text-base font-semibold tracking-tight">Repeating</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Current week — check off days as you go; use edit schedule to change
        which days repeat.
      </p>
      <Suspense
        fallback={<p className="mt-4 text-sm text-zinc-400">Loading…</p>}
      >
        <RepeatingTasks />
      </Suspense>
    </div>
  );
}