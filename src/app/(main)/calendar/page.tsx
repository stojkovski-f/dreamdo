import { CalendarView } from "@/components/CalendarView";
import { requireUser } from "@/lib/auth/require-user";
import { loadCalendarPageData } from "@/lib/calendar-page-data";
import { connection } from "next/server";
import { Suspense } from "react";

async function CalendarContent() {
  await connection();
  const user = await requireUser();
  const { tasks, deadlines, timeBlocks } = await loadCalendarPageData(user.id);

  return (
    <CalendarView tasks={tasks} deadlines={deadlines} timeBlocks={timeBlocks} />
  );
}

export default function CalendarPage() {
  return (
    <div className="min-w-0 px-8 pt-10 pb-16">
      <h1 className="text-base font-semibold tracking-tight">Calendar</h1>
      <Suspense
        fallback={<p className="mt-4 text-sm text-zinc-400">Loading…</p>}
      >
        <div className="mt-6 min-w-0 w-full">
          <CalendarContent />
        </div>
      </Suspense>
    </div>
  );
}