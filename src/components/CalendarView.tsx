"use client";

import { setTaskChecked } from "@/app/projects/actions";
import type {
  CalendarDeadlineItem,
  CalendarTaskItem,
} from "@/lib/calendar-page-data";
import {
  addMonths,
  dateFromDateKey,
  dateKeyFromDate,
  daysInMonth,
  formatCalendarListDateParts,
  formatCalendarMonthTitle,
  groupByDateKey,
  sortedDateKeys,
  startOfDayLocal,
  startOfMonth,
  weekdayIndexMondayFirst,
} from "@/lib/calendar-dates";
import { describeTaskScheduledAt } from "@/lib/task-scheduled-label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function DateSeparator({ dateKey }: { dateKey: string }) {
  const { dayMonth, year } = formatCalendarListDateParts(dateKey);

  return (
    <div className="mt-6 flex items-center gap-2 text-sm text-foreground">
      <span className="shrink-0 font-bold">{dayMonth}</span>
      <div
        className="h-px min-w-0 flex-1 bg-black/15 dark:bg-white/15"
        aria-hidden
      />
      <span className="shrink-0 font-bold">{year}</span>
    </div>
  );
}

function CalendarTaskRow({ task }: { task: CalendarTaskItem }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const done = task.checked >= task.count;

  function checkAt(index: number) {
    const checked = index < task.checked ? index : index + 1;
    startTransition(async () => {
      await setTaskChecked(task.id, checked);
      router.refresh();
    });
  }

  return (
    <li className="flex items-center gap-3 text-sm">
      <span className="flex shrink-0 flex-wrap items-center gap-1.5">
        {Array.from({ length: task.count }, (_, index) => (
          <input
            key={index}
            type="checkbox"
            checked={index < task.checked}
            aria-label={`${task.name} ${index + 1} of ${task.count}`}
            onChange={() => checkAt(index)}
            className="size-4"
          />
        ))}
      </span>
      <span
        className={`min-w-0 ${done ? "text-zinc-400 line-through" : "text-foreground"}`}
      >
        {task.projectId ? (
          <Link href={`/projects/${task.projectId}`} className="hover:underline">
            {task.name}
          </Link>
        ) : (
          task.name
        )}
        {task.projectName ? (
          <span className="font-normal text-zinc-500">
            {" "}
            · {task.projectName}
          </span>
        ) : null}
      </span>
    </li>
  );
}

export function CalendarView({
  tasks,
  deadlines,
}: {
  tasks: CalendarTaskItem[];
  deadlines: CalendarDeadlineItem[];
}) {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));

  const tasksByDate = useMemo(
    () =>
      groupByDateKey(tasks, (task) => dateFromDateKey(task.dateKey)),
    [tasks],
  );
  const deadlinesByDate = useMemo(
    () =>
      groupByDateKey(deadlines, (item) => dateFromDateKey(item.dateKey)),
    [deadlines],
  );

  const taskDateKeys = useMemo(() => sortedDateKeys(tasksByDate), [tasksByDate]);
  const deadlineDateKeys = useMemo(
    () => sortedDateKeys(deadlinesByDate),
    [deadlinesByDate],
  );

  const todayKey = dateKeyFromDate(startOfDayLocal(new Date()));

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const monthLength = daysInMonth(year, month);
  const leadingEmpty = weekdayIndexMondayFirst(new Date(year, month, 1));

  function dayCellClass(dateKey: string) {
    const hasDeadline = deadlinesByDate.has(dateKey);
    const hasTasks = tasksByDate.has(dateKey);
    if (hasDeadline) {
      return "bg-red-100 text-red-950 hover:bg-red-200 dark:bg-red-950/50 dark:text-red-100 dark:hover:bg-red-950/70";
    }
    if (hasTasks) {
      return "bg-blue-100 text-blue-950 hover:bg-blue-200 dark:bg-blue-950/40 dark:text-blue-100 dark:hover:bg-blue-950/60";
    }
    return "text-foreground hover:bg-black/5 dark:hover:bg-white/10";
  }

  function onDayClick(dateKey: string) {
    const hasDeadline = deadlinesByDate.has(dateKey);
    if (hasDeadline) {
      scrollToId(`calendar-deadline-${dateKey}`);
      return;
    }
    if (tasksByDate.has(dateKey)) {
      scrollToId(`calendar-tasks-${dateKey}`);
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setViewMonth((current) => addMonths(current, -1))}
          className="rounded-md px-2 py-1 text-sm text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
          aria-label="Previous month"
        >
          ←
        </button>
        <h2 className="text-base font-semibold tracking-tight">
          {formatCalendarMonthTitle(viewMonth)}
        </h2>
        <button
          type="button"
          onClick={() => setViewMonth((current) => addMonths(current, 1))}
          className="rounded-md px-2 py-1 text-sm text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
          aria-label="Next month"
        >
          →
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-medium text-zinc-500">
        {weekdayLabels.map((label) => (
          <div key={label} className="py-1">
            {label}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: leadingEmpty }, (_, index) => (
          <div key={`pad-${index}`} aria-hidden className="aspect-square" />
        ))}
        {Array.from({ length: monthLength }, (_, index) => {
          const day = index + 1;
          const date = new Date(year, month, day);
          const dateKey = dateKeyFromDate(date);
          const isToday = dateKey === todayKey;
          const hasContent =
            tasksByDate.has(dateKey) || deadlinesByDate.has(dateKey);

          return (
            <button
              key={dateKey}
              type="button"
              disabled={!hasContent}
              onClick={() => onDayClick(dateKey)}
              className={`aspect-square rounded-md text-sm tabular-nums transition-colors disabled:cursor-default disabled:opacity-100 ${dayCellClass(dateKey)} ${
                isToday ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-12 space-y-10">
        <section>
          <h3 className="text-2xl font-semibold tracking-tight text-zinc-300">
            Scheduled tasks
          </h3>
          {taskDateKeys.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">No scheduled tasks.</p>
          ) : (
            <div className="mt-4">
              {taskDateKeys.map((dateKey) => (
                <div
                  key={dateKey}
                  id={`calendar-tasks-${dateKey}`}
                  className="scroll-mt-24"
                >
                  <DateSeparator dateKey={dateKey} />
                  <ul className="mt-3 space-y-2">
                    {(tasksByDate.get(dateKey) ?? []).map((task) => (
                      <CalendarTaskRow key={task.id} task={task} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="text-2xl font-semibold tracking-tight text-zinc-300">
            Project Deadlines
          </h3>
          {deadlineDateKeys.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">No project deadlines.</p>
          ) : (
            <div className="mt-4">
              {deadlineDateKeys.map((dateKey) => (
                <div
                  key={dateKey}
                  id={`calendar-deadline-${dateKey}`}
                  className="scroll-mt-24"
                >
                  <DateSeparator dateKey={dateKey} />
                  <ul className="mt-3 space-y-2">
                    {(deadlinesByDate.get(dateKey) ?? []).map((project) => (
                      <li key={project.id} className="text-sm font-normal">
                        <Link
                          href={`/projects/${project.id}`}
                          className="text-foreground hover:underline"
                        >
                          {project.name}
                        </Link>
                        <span className="text-zinc-500">
                          {" · "}
                          {describeTaskScheduledAt(
                            dateFromDateKey(project.dateKey),
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}