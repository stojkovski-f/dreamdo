import { WeekView } from "@/components/WeekView";
import { parseWeekStartParam } from "@/lib/calendar-dates";
import { requireUser } from "@/lib/auth/require-user";
import {
  defaultWeekStart,
  loadWeekPageData,
} from "@/lib/week-page-data";
import { connection } from "next/server";
import { Suspense } from "react";

async function WeekContent({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; block?: string; day?: string }>;
}) {
  await connection();
  const { week, block, day } = await searchParams;
  const weekStartMonday = parseWeekStartParam(week) ?? defaultWeekStart();
  const user = await requireUser();
  const { tasks, timeBlocks } = await loadWeekPageData(
    user.id,
    weekStartMonday,
  );

  return (
    <WeekView
      weekStartMonday={weekStartMonday}
      tasks={tasks}
      timeBlocks={timeBlocks}
      initialEditBlockId={block ?? null}
      initialFocusDayKey={day ?? null}
    />
  );
}

export default function WeekPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; block?: string; day?: string }>;
}) {
  return (
    <div className="min-w-0 px-4 pb-16 pt-10 md:px-8">
      <Suspense
        fallback={<p className="text-sm text-zinc-400">Loading…</p>}
      >
        <div>
          <WeekContent searchParams={searchParams} />
        </div>
      </Suspense>
    </div>
  );
}