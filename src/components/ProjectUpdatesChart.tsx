import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayKey(date: Date) {
  return startOfDay(date).toISOString();
}

function formatDayLabel(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
  }).format(date);
}

async function sevenDayProjectUpdateCounts(userId: string) {
  const today = startOfDay(new Date());
  const days: Date[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setDate(day.getDate() - offset);
    days.push(day);
  }

  const rangeStart = days[0]!;
  const rangeEnd = new Date(today);
  rangeEnd.setDate(rangeEnd.getDate() + 1);

  const updates = await prisma.projectUpdate.findMany({
    where: {
      project: { userId },
      date: {
        gte: rangeStart,
        lt: rangeEnd,
      },
    },
    select: { projectId: true, date: true },
  });

  const projectsByDay = new Map<string, Set<string>>();
  for (const day of days) {
    projectsByDay.set(dayKey(day), new Set());
  }

  for (const update of updates) {
    projectsByDay.get(dayKey(update.date))?.add(update.projectId);
  }

  return days.map((date) => ({
    label: formatDayLabel(date),
    count: projectsByDay.get(dayKey(date))?.size ?? 0,
  }));
}

export async function ProjectUpdatesChart() {
  await connection();
  const user = await requireUser();
  const points = await sevenDayProjectUpdateCounts(user.id);
  const maxCount = Math.max(1, ...points.map((point) => point.count));
  const ticks = Array.from({ length: maxCount + 1 }, (_, index) => maxCount - index);

  return (
    <section className="min-w-0 rounded-lg border border-black/20 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">
        Projects updated
      </h2>
      <p className="mt-1 text-xs text-zinc-500">Last 7 days</p>

      <div
        className="mt-4 flex gap-2"
        role="img"
        aria-label={points
          .map((point) => `${point.label}: ${point.count} projects`)
          .join(", ")}
      >
        <div
          className="flex w-4 shrink-0 flex-col justify-between text-right text-[10px] tabular-nums text-zinc-400"
          aria-hidden
        >
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="grid h-36 grid-cols-7 items-end gap-1 border-b border-l border-black/10 pl-1 dark:border-white/10">
            {points.map((point) => {
              const height =
                point.count === 0 ? 0 : Math.max(6, (point.count / maxCount) * 100);
              return (
                <div
                  key={point.label}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-xs tabular-nums text-zinc-500">
                    {point.count > 0 ? point.count : ""}
                  </span>
                  <div
                    className="w-full max-w-8 rounded-t bg-zinc-800 dark:bg-zinc-300"
                    style={{ height: `${height}%` }}
                    title={`${point.count} project${point.count === 1 ? "" : "s"}`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-0.5 pl-1 text-center text-[10px] leading-tight text-zinc-500">
            {points.map((point) => (
              <span key={point.label}>{point.label}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}