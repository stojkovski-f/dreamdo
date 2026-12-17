"use client";

import { updateTaskRepeatingSchedule } from "@/app/projects/actions";
import {
  RepeatingSchedulePopover,
  type RepeatingScheduleSavePayload,
} from "@/components/RepeatingSchedulePopover";
import {
  encodeRepeatingMonthWeeks,
  isRepeatingPattern,
  isRepeatingWeekdayActiveInWeek,
  parseRepeatingPattern,
  shortWeekdayLabels,
  toggleRepeatingDayDone,
} from "@/lib/task-repeating";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useRef, useState, useTransition } from "react";

export type RepeatingTaskRow = {
  id: string;
  name: string;
  projectId: string | null;
  projectName: string | null;
  repeating: string;
  repeatingMonthly: boolean;
  repeatingMonthWeeks: string;
};

type RowPatch =
  | {
      id: string;
      repeating: string;
      repeatingMonthly: boolean;
      repeatingMonthWeeks: string;
    }
  | { id: string; remove: true };

export function RepeatingTasksTable({ rows }: { rows: RepeatingTaskRow[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [scheduleOpenTaskId, setScheduleOpenTaskId] = useState<string | null>(
    null,
  );
  const scheduleAnchorRef = useRef<HTMLButtonElement>(null);
  const [optimisticRows, setOptimisticRows] = useOptimistic(
    rows,
    (current: RepeatingTaskRow[], patch: RowPatch) => {
      if ("remove" in patch) {
        return current.filter((row) => row.id !== patch.id);
      }
      return current.map((row) => (row.id === patch.id ? { ...row, ...patch } : row));
    },
  );

  function applySchedule(taskId: string, payload: RepeatingScheduleSavePayload) {
    startTransition(async () => {
      const repeatingMonthWeeks = encodeRepeatingMonthWeeks(
        payload.repeatingMonthWeeks,
      );
      if (!isRepeatingPattern(payload.pattern)) {
        setOptimisticRows({ id: taskId, remove: true });
        setScheduleOpenTaskId((current) => (current === taskId ? null : current));
      } else {
        setOptimisticRows({
          id: taskId,
          repeating: payload.pattern,
          repeatingMonthly: payload.repeatingMonthly,
          repeatingMonthWeeks,
        });
      }
      await updateTaskRepeatingSchedule(taskId, {
        pattern: payload.pattern,
        repeatingMonthly: payload.repeatingMonthly,
        repeatingMonthWeeks: payload.repeatingMonthWeeks,
      });
      router.refresh();
    });
  }

  function toggleDayDone(task: RepeatingTaskRow, dayIndex: number) {
    const repeating = toggleRepeatingDayDone(task.repeating, dayIndex);
    applySchedule(task.id, {
      pattern: repeating,
      repeatingMonthly: task.repeatingMonthly,
      repeatingMonthWeeks: task.repeatingMonthWeeks
        .split("")
        .map((char) => char === "1"),
    });
  }

  if (optimisticRows.length === 0) {
    return (
      <p className="mt-4 text-sm text-zinc-500">No repeating tasks yet.</p>
    );
  }

  return (
    <div className="mt-4 min-w-0 overflow-x-auto">
      <table className="w-full min-w-[40rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-black/10 text-left text-xs font-medium text-zinc-500 dark:border-white/10">
            <th className="pb-2 pr-4 font-medium">Task</th>
            <th className="pb-2 pr-4 font-medium">Project</th>
            <th className="pb-2 pr-4 font-medium">Schedule</th>
            {shortWeekdayLabels.map((label) => (
              <th
                key={label}
                className="w-9 pb-2 text-center font-medium tabular-nums"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {optimisticRows.map((task) => {
            const days = parseRepeatingPattern(task.repeating);
            const scheduleOpen = scheduleOpenTaskId === task.id;
            const monthlySettings = {
              repeatingMonthly: task.repeatingMonthly,
              repeatingMonthWeeks: task.repeatingMonthWeeks,
            };

            return (
              <tr
                key={task.id}
                className="border-b border-black/10 dark:border-white/10"
              >
                <td className="max-w-[14rem] py-3 pr-4">
                  <span className="line-clamp-2">{task.name}</span>
                </td>
                <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                  {task.projectId && task.projectName ? (
                    <Link
                      href={`/projects/${task.projectId}`}
                      prefetch={false}
                      className="hover:underline"
                    >
                      {task.projectName}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="py-3 pr-4">
                  <button
                    ref={scheduleOpen ? scheduleAnchorRef : undefined}
                    type="button"
                    onClick={() =>
                      setScheduleOpenTaskId((current) =>
                        current === task.id ? null : task.id,
                      )
                    }
                    className={`text-sm ${
                      scheduleOpen
                        ? "font-medium text-foreground"
                        : "text-zinc-500 hover:text-foreground"
                    }`}
                    aria-expanded={scheduleOpen}
                  >
                    edit schedule
                  </button>
                  {scheduleOpen ? (
                    <RepeatingSchedulePopover
                      anchorRef={scheduleAnchorRef}
                      repeating={task.repeating}
                      repeatingMonthly={task.repeatingMonthly}
                      repeatingMonthWeeks={task.repeatingMonthWeeks}
                      open
                      onOpenChange={(open) =>
                        setScheduleOpenTaskId(open ? task.id : null)
                      }
                      onSave={(payload) => applySchedule(task.id, payload)}
                    />
                  ) : null}
                </td>
                {days.map((day, index) => {
                  const active = isRepeatingWeekdayActiveInWeek(
                    task.repeating,
                    index,
                    monthlySettings,
                  );
                  return (
                    <td key={day.label} className="py-3 text-center">
                      {active ? (
                        <input
                          type="checkbox"
                          checked={day.done}
                          aria-label={`${task.name} done on ${shortWeekdayLabels[index]}`}
                          onChange={() => toggleDayDone(task, index)}
                          className="size-4"
                        />
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}