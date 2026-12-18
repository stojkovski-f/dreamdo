"use client";

import { setTaskChecked } from "@/app/projects/actions";
import type {
  CalendarDeadlineItem,
  CalendarTaskItem,
  CalendarTimeBlockItem,
} from "@/lib/calendar-page-data";
import {
  addMonths,
  dateFromDateKey,
  dateKeyFromDate,
  daysInMonth,
  formatCalendarListDateParts,
  formatCalendarMonthTitle,
  groupByDateKey,
  startOfDayLocal,
  startOfMonth,
  startOfWeekMonday,
  weekdayIndexMondayFirst,
} from "@/lib/calendar-dates";
import {
  formatTimeBlockStartLabel,
  timeBlockDisplayLabel,
  timeBlockIsFinished,
} from "@/lib/time-block";
import { describeTaskScheduledAt } from "@/lib/task-scheduled-label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarSixMonthRail } from "@/components/CalendarSixMonthRail";
import { Fragment, useMemo, useState, useTransition } from "react";

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const LIST_FLASH_SCROLL_DELAY_MS = 500;

function flashCalendarListSection(sectionId: string) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  const rows = section.querySelectorAll("ul > li");
  const targets =
    rows.length > 0 ? rows : section.querySelectorAll(":scope > li");

  const elements =
    targets.length > 0
      ? (Array.from(targets) as HTMLElement[])
      : [section];

  for (const el of elements) {
    el.classList.remove("calendar-list-entry-flash");
    void el.offsetWidth;
    el.classList.add("calendar-list-entry-flash");
    el.addEventListener(
      "animationend",
      () => el.classList.remove("calendar-list-entry-flash"),
      { once: true },
    );
  }
}

function scrollToIdAndFlash(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => {
    flashCalendarListSection(id);
  }, LIST_FLASH_SCROLL_DELAY_MS);
}

function TimelineYearSeparator({ year }: { year: number }) {
  return (
    <div
      className="mt-6 flex items-center gap-2"
      role="presentation"
      aria-label={`Year ${year}`}
    >
      <div className="h-px min-w-0 flex-1 bg-black/15 dark:bg-white/15" />
      <span className="shrink-0 text-sm font-bold tabular-nums text-foreground">
        {year}
      </span>
    </div>
  );
}

function TimelineDateSeparator({ dateKey }: { dateKey: string }) {
  const { dayMonth } = formatCalendarListDateParts(dateKey);

  return (
    <p className="mt-6 text-sm font-bold text-foreground">{dayMonth}</p>
  );
}

function yearFromDateKey(dateKey: string) {
  return dateFromDateKey(dateKey).getFullYear();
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

function weekHrefForTimeBlock(block: CalendarTimeBlockItem) {
  const monday = startOfWeekMonday(dateFromDateKey(block.dateKey));
  return `/week?week=${dateKeyFromDate(monday)}&block=${block.id}`;
}

function CalendarDeadlineRow({ project }: { project: CalendarDeadlineItem }) {
  return (
    <li className="flex items-center gap-3 text-sm font-normal">
      <span className="shrink-0 text-base leading-none" aria-hidden>
        ⏰
      </span>
      <span className="min-w-0">
        <Link
          href={`/projects/${project.id}`}
          className="text-foreground hover:underline"
        >
          {project.name}
        </Link>
        <span className="text-zinc-500">
          {" · Deadline "}
          {describeTaskScheduledAt(dateFromDateKey(project.dateKey))}
        </span>
      </span>
    </li>
  );
}

function CalendarTimeBlockRow({ block }: { block: CalendarTimeBlockItem }) {
  const finished = timeBlockIsFinished(block.status);
  const label = timeBlockDisplayLabel(block);
  const timeLabel = `${formatTimeBlockStartLabel(block.startMin)} – ${formatTimeBlockStartLabel(block.endMin)}`;

  return (
    <li className="flex items-center gap-3 text-sm">
      <span className="flex size-4 shrink-0 text-violet-600 dark:text-violet-300">
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="size-4"
          aria-hidden
        >
          <rect x="2.5" y="4" width="15" height="13.5" rx="1.5" />
          <path d="M6.5 2.5v3M13.5 2.5v3M2.5 8h15" />
        </svg>
      </span>
      <span
        className={`min-w-0 ${finished ? "text-zinc-400 line-through" : "text-foreground"}`}
      >
        <Link href={weekHrefForTimeBlock(block)} className="hover:underline">
          {label}
        </Link>
        <span className="font-normal text-zinc-500"> · {timeLabel}</span>
      </span>
    </li>
  );
}

export function CalendarView({
  tasks,
  deadlines,
  timeBlocks,
}: {
  tasks: CalendarTaskItem[];
  deadlines: CalendarDeadlineItem[];
  timeBlocks: CalendarTimeBlockItem[];
}) {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));
  const [sixMonthsOpen, setSixMonthsOpen] = useState(true);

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

  const eventsByDate = useMemo(
    () =>
      groupByDateKey(timeBlocks, (block) => dateFromDateKey(block.dateKey)),
    [timeBlocks],
  );
  const todayKey = dateKeyFromDate(startOfDayLocal(new Date()));

  const timelineDateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const key of tasksByDate.keys()) keys.add(key);
    for (const key of eventsByDate.keys()) keys.add(key);
    for (const key of deadlinesByDate.keys()) keys.add(key);
    return [...keys].sort();
  }, [tasksByDate, eventsByDate, deadlinesByDate]);

  const timelineCurrentYear = new Date().getFullYear();

  const weekScheduledDateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const key of tasksByDate.keys()) keys.add(key);
    for (const key of eventsByDate.keys()) keys.add(key);
    return keys;
  }, [tasksByDate, eventsByDate]);

  const deadlineProjectIdByDateKey = useMemo(() => {
    const map = new Map<string, string>();
    for (const [dateKey, items] of deadlinesByDate) {
      const first = items[0];
      if (first) map.set(dateKey, first.id);
    }
    return map;
  }, [deadlinesByDate]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const monthLength = daysInMonth(year, month);
  const leadingEmpty = weekdayIndexMondayFirst(new Date(year, month, 1));

  function dayCellClass(dateKey: string) {
    const hasDeadline = deadlinesByDate.has(dateKey);
    const hasTasks = tasksByDate.has(dateKey);
    const hasEvents = eventsByDate.has(dateKey);
    if (hasDeadline) {
      return "bg-red-100 text-red-950 hover:bg-red-200 dark:bg-red-950/50 dark:text-red-100 dark:hover:bg-red-950/70";
    }
    if (hasTasks) {
      return "bg-blue-100 text-blue-950 hover:bg-blue-200 dark:bg-blue-950/40 dark:text-blue-100 dark:hover:bg-blue-950/60";
    }
    if (hasEvents) {
      return "bg-violet-100 text-violet-950 hover:bg-violet-200 dark:bg-violet-950/40 dark:text-violet-100 dark:hover:bg-violet-950/60";
    }
    return "text-foreground hover:bg-black/5 dark:hover:bg-white/10";
  }

  function onDayClick(dateKey: string) {
    const hasContent =
      deadlinesByDate.has(dateKey) ||
      tasksByDate.has(dateKey) ||
      eventsByDate.has(dateKey);
    if (hasContent) {
      scrollToIdAndFlash(`calendar-timeline-${dateKey}`);
    }
  }

  return (
    <div className="min-w-0 w-full">
      <div
        className={`relative flex w-full flex-col gap-6 lg:flex-row lg:items-start lg:gap-x-12 xl:gap-x-20 ${
          sixMonthsOpen ? "" : "lg:justify-center"
        }`}
      >
        {!sixMonthsOpen ? (
          <button
            type="button"
            onClick={() => setSixMonthsOpen(true)}
            className="absolute right-0 top-0 z-20 rounded-md border border-black/10 bg-background px-2.5 py-1 text-[11px] font-medium text-zinc-500 shadow-sm hover:bg-black/5 hover:text-foreground dark:border-white/15"
          >
            Show half-year
          </button>
        ) : null}
        <div className="min-w-0 w-full lg:w-[60%] lg:max-w-[60%] lg:flex-none">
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
            tasksByDate.has(dateKey) ||
            deadlinesByDate.has(dateKey) ||
            eventsByDate.has(dateKey);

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
        </div>

        <div
          className={`relative min-w-0 overflow-hidden motion-safe:transition-[width,opacity,max-height] motion-safe:duration-300 motion-safe:ease-in-out max-lg:w-full ${
            sixMonthsOpen
              ? "max-lg:max-h-[5000px] max-lg:opacity-100 lg:w-[40%] lg:max-w-[40%] lg:flex-none lg:opacity-100"
              : "pointer-events-none max-h-0 opacity-0 lg:h-auto lg:max-h-none lg:w-0 lg:max-w-0 lg:opacity-100"
          }`}
          aria-hidden={!sixMonthsOpen}
        >
          {sixMonthsOpen ? (
            <div className="mb-3 flex shrink-0 justify-center">
              <button
                type="button"
                onClick={() => setSixMonthsOpen(false)}
                className="rounded-md px-2 py-1 text-[11px] font-medium text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
                title="Hide the six-month mini calendar spread"
              >
                Hide half-year →
              </button>
            </div>
          ) : null}
          <div className="min-w-full overflow-hidden">
            <div
              className={`motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-in-out ${
                sixMonthsOpen ? "translate-x-0" : "translate-x-full"
              }`}
            >
              <CalendarSixMonthRail
                todayKey={todayKey}
                weekScheduledDateKeys={weekScheduledDateKeys}
                deadlineProjectIdByDateKey={deadlineProjectIdByDateKey}
              />
            </div>
          </div>
        </div>
      </div>

      <div
        className={`mt-12 w-full space-y-10 motion-safe:transition-[margin] motion-safe:duration-300 motion-safe:ease-in-out lg:w-[60%] lg:max-w-[60%] ${
          sixMonthsOpen ? "" : "lg:mx-auto"
        }`}
      >
        <section>
          <h3 className="text-2xl font-semibold tracking-tight text-zinc-300">
            Timeline List
          </h3>
          {timelineDateKeys.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">Nothing on the timeline yet.</p>
          ) : (
            <div className="mt-4">
              <TimelineYearSeparator year={timelineCurrentYear} />
              {timelineDateKeys.map((dateKey, index) => {
                const year = yearFromDateKey(dateKey);
                const prevYear =
                  index > 0
                    ? yearFromDateKey(timelineDateKeys[index - 1]!)
                    : null;
                const showYearBreak =
                  (index === 0 && year !== timelineCurrentYear) ||
                  (prevYear != null && year !== prevYear);

                return (
                  <Fragment key={dateKey}>
                    {showYearBreak ? (
                      <TimelineYearSeparator year={year} />
                    ) : null}
                    <div
                      id={`calendar-timeline-${dateKey}`}
                      className="scroll-mt-24"
                    >
                      <TimelineDateSeparator dateKey={dateKey} />
                      <ul className="mt-3 space-y-2">
                        {(deadlinesByDate.get(dateKey) ?? []).map((project) => (
                          <CalendarDeadlineRow
                            key={`deadline-${project.id}`}
                            project={project}
                          />
                        ))}
                        {(tasksByDate.get(dateKey) ?? []).map((task) => (
                          <CalendarTaskRow key={task.id} task={task} />
                        ))}
                        {(eventsByDate.get(dateKey) ?? []).map((block) => (
                          <CalendarTimeBlockRow key={block.id} block={block} />
                        ))}
                      </ul>
                    </div>
                  </Fragment>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}