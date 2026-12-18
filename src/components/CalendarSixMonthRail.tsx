"use client";

import {
  addMonths,
  dateFromDateKey,
  dateKeyFromDate,
  daysInMonth,
  startOfMonth,
  startOfWeekMonday,
  weekdayIndexMondayFirst,
} from "@/lib/calendar-dates";
import Link from "next/link";
import { useMemo } from "react";

const YEAR_DIVIDER_SLOT_CLASS =
  "flex h-8 shrink-0 items-center justify-center";
const YEAR_DIVIDER_SLOT_COMPACT_CLASS =
  "flex h-4 shrink-0 items-center justify-center";

const WEEKDAY_INITIALS = ["M", "T", "W", "T", "F", "S", "S"] as const;

/** Extra width per weekday column in mini-month grids (px). */
const MINI_MONTH_COL_EXTRA_PX = 3;
const MINI_MONTH_PAIR_MAX_W = `calc(20rem + ${MINI_MONTH_COL_EXTRA_PX * 7 * 2}px)`;
const MINI_MONTH_DAY_GRID_CLASS = "grid grid-cols-7 gap-x-[3px]";

const MONTH_TITLES = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

function weekHrefForDateKey(dateKey: string) {
  const monday = startOfWeekMonday(dateFromDateKey(dateKey));
  return `/week?week=${dateKeyFromDate(monday)}&day=${dateKey}`;
}

function YearDivider({ year }: { year: number }) {
  return (
    <div
      className="flex w-full items-center gap-2"
      role="presentation"
      aria-hidden
    >
      <div className="h-px min-w-0 flex-1 bg-black/15 dark:bg-white/15" />
      <span className="shrink-0 text-[10px] font-semibold tabular-nums tracking-wide text-zinc-500">
        {year}
      </span>
      <div className="h-px min-w-0 flex-1 bg-black/15 dark:bg-white/15" />
    </div>
  );
}

function YearDividerSlot({
  year,
  compact = false,
}: {
  year: number | null;
  compact?: boolean;
}) {
  const slotClass = compact
    ? YEAR_DIVIDER_SLOT_COMPACT_CLASS
    : YEAR_DIVIDER_SLOT_CLASS;
  return (
    <div className={slotClass} aria-hidden={year == null}>
      {year != null ? <YearDivider year={year} /> : null}
    </div>
  );
}

function MiniMonth({
  monthStart,
  todayKey,
  weekScheduledDateKeys,
  deadlineProjectIdByDateKey,
}: {
  monthStart: Date;
  todayKey: string;
  weekScheduledDateKeys: Set<string>;
  deadlineProjectIdByDateKey: Map<string, string>;
}) {
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const monthLength = daysInMonth(year, month);
  const leadingEmpty = weekdayIndexMondayFirst(new Date(year, month, 1));

  return (
    <section className="mx-auto w-full max-w-[calc(9.25rem+21px)]">
      <h3 className="text-center text-[10px] font-semibold tracking-[0.2em] text-zinc-500">
        {MONTH_TITLES[month]}
      </h3>
      <div className={`mt-2 ${MINI_MONTH_DAY_GRID_CLASS} text-center text-[9px] font-medium text-zinc-400`}>
        {WEEKDAY_INITIALS.map((label, index) => (
          <span key={`${label}-${index}`} className="leading-4">
            {label}
          </span>
        ))}
      </div>
      <div className={`mt-0.5 ${MINI_MONTH_DAY_GRID_CLASS}`}>
        {Array.from({ length: leadingEmpty }, (_, index) => (
          <span key={`pad-${index}`} className="h-[1.625rem]" aria-hidden />
        ))}
        {Array.from({ length: monthLength }, (_, index) => {
          const day = index + 1;
          const dateKey = dateKeyFromDate(new Date(year, month, day));
          const isToday = dateKey === todayKey;
          const deadlineProjectId = deadlineProjectIdByDateKey.get(dateKey);
          const hasDeadline = deadlineProjectId != null;
          const hasWeekScheduled = weekScheduledDateKeys.has(dateKey);
          const isClickable = hasDeadline || hasWeekScheduled;

          const dayClasses = [
            "inline-flex size-[1.4375rem] items-center justify-center rounded-full text-[10px] tabular-nums leading-none",
            isToday ? "bg-red-600 text-white" : "text-foreground",
            hasDeadline && !isToday
              ? "ring-1 ring-inset ring-red-600"
              : "",
            hasWeekScheduled && !isToday && !hasDeadline
              ? "ring-1 ring-inset ring-foreground/70"
              : "",
            isClickable && !isToday
              ? "hover:bg-black/5 dark:hover:bg-white/10"
              : isClickable && isToday
                ? "hover:opacity-90"
                : "",
          ]
            .filter(Boolean)
            .join(" ");

          const inner = <span className={dayClasses}>{day}</span>;

          const linkClass =
            "rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground";

          return (
            <span key={dateKey} className="flex h-[1.625rem] items-center justify-center">
              {isClickable ? (
                <Link
                  href={
                    hasDeadline
                      ? `/projects/${deadlineProjectId}`
                      : weekHrefForDateKey(dateKey)
                  }
                  className={linkClass}
                  aria-label={
                    hasDeadline
                      ? `Project deadline ${dateKey}`
                      : `Week of ${dateKey}`
                  }
                >
                  {inner}
                </Link>
              ) : (
                inner
              )}
            </span>
          );
        })}
      </div>
    </section>
  );
}

export function CalendarSixMonthRail({
  todayKey,
  weekScheduledDateKeys,
  deadlineProjectIdByDateKey,
}: {
  todayKey: string;
  weekScheduledDateKeys: Set<string>;
  deadlineProjectIdByDateKey: Map<string, string>;
}) {
  const rows = useMemo(() => {
    const start = startOfMonth(new Date());
    const months = Array.from({ length: 6 }, (_, index) =>
      addMonths(start, index),
    );

    return [0, 1, 2].map((rowIndex) => {
      const left = months[rowIndex]!;
      const right = months[rowIndex + 3]!;
      const prevLeft = rowIndex > 0 ? months[rowIndex - 1]! : null;
      const prevRight = months[rowIndex + 2]!;

      const leftDividerYear =
        prevLeft != null && left.getFullYear() !== prevLeft.getFullYear()
          ? left.getFullYear()
          : null;
      const rightDividerYear =
        right.getFullYear() !== prevRight.getFullYear()
          ? right.getFullYear()
          : null;

      return {
        key: `${dateKeyFromDate(left)}-${dateKeyFromDate(right)}`,
        left,
        right,
        leftDividerYear,
        rightDividerYear,
      };
    });
  }, []);

  const firstRowCompact =
    rows[0] != null &&
    rows[0].leftDividerYear == null &&
    rows[0].rightDividerYear == null;

  const omitFirstDividerRow =
    firstRowCompact &&
    rows[0] != null &&
    rows[0].leftDividerYear == null &&
    rows[0].rightDividerYear == null;

  return (
    <aside
      className="w-full min-w-0"
      aria-label="Six-month half-year calendar"
    >
      <div className="lg:sticky lg:top-6">
        <div className="flex flex-col gap-7">
          {rows.map((row, rowIndex) => (
            <div key={row.key} className="min-w-0">
              {omitFirstDividerRow && rowIndex === 0 ? null : (
                <div
                  className="mx-auto grid max-w-[var(--mini-month-pair-max-w)] grid-cols-2 gap-x-7"
                  style={{
                    ["--mini-month-pair-max-w" as string]: MINI_MONTH_PAIR_MAX_W,
                  }}
                >
                  <YearDividerSlot
                    year={row.leftDividerYear}
                    compact={firstRowCompact && rowIndex === 0}
                  />
                  <YearDividerSlot
                    year={row.rightDividerYear}
                    compact={firstRowCompact && rowIndex === 0}
                  />
                </div>
              )}
              <div
                className="mx-auto grid max-w-[var(--mini-month-pair-max-w)] grid-cols-2 gap-x-7"
                style={{
                  ["--mini-month-pair-max-w" as string]: MINI_MONTH_PAIR_MAX_W,
                }}
              >
                <MiniMonth
                  monthStart={row.left}
                  todayKey={todayKey}
                  weekScheduledDateKeys={weekScheduledDateKeys}
                  deadlineProjectIdByDateKey={deadlineProjectIdByDateKey}
                />
                <MiniMonth
                  monthStart={row.right}
                  todayKey={todayKey}
                  weekScheduledDateKeys={weekScheduledDateKeys}
                  deadlineProjectIdByDateKey={deadlineProjectIdByDateKey}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}