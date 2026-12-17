"use client";

import {
  computeProjectTimeline,
  formatTimelineDate,
  remainingTimeBarColor,
} from "@/lib/project-timeline";
import { useMemo } from "react";

function ClockIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="size-4 shrink-0 text-zinc-500"
    >
      <circle cx="10" cy="10" r="7.25" />
      <path d="M10 5.5v4.5l3 1.5" strokeLinecap="round" />
    </svg>
  );
}

function TimelineMarker({
  percent,
  label,
  dateLabel,
}: {
  percent: number;
  label: string;
  dateLabel: string;
}) {
  return (
    <button
      type="button"
      className="group absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      style={{ left: `${percent}%` }}
      aria-label={`${label}, ${dateLabel}`}
    >
      <span className="block size-2.5 rounded-full border border-zinc-400 bg-white shadow-sm dark:border-zinc-500 dark:bg-white" />
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs text-white opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-zinc-100 dark:text-zinc-900"
      >
        <span className="block font-medium">{label}</span>
        <span className="block text-zinc-300 dark:text-zinc-600">{dateLabel}</span>
      </span>
    </button>
  );
}

export function ProjectTimelineBar({
  createdAt,
  targetDate,
  nowIso,
}: {
  createdAt: string;
  targetDate: string;
  nowIso: string;
}) {
  const geometry = useMemo(
    () =>
      computeProjectTimeline(
        new Date(createdAt),
        new Date(targetDate),
        new Date(nowIso),
      ),
    [createdAt, targetDate, nowIso],
  );

  if (!geometry) return null;

  const remainingColor = geometry.pastDeadline
    ? null
    : remainingTimeBarColor(geometry.remainingRatio);

  return (
    <div className="flex min-w-0 items-center gap-3">
      <ClockIcon />
      <div className="relative min-w-0 flex-1 pt-2 pb-2">
        <div
          className="relative h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
          aria-hidden
        >
          <div
            className="absolute inset-y-0 left-0 rounded-l-full bg-zinc-400 dark:bg-zinc-500"
            style={{ width: `${geometry.elapsedPercent}%` }}
          />
          {remainingColor && geometry.remainingPercent > 0 ? (
            <div
              className={`absolute inset-y-0 rounded-r-full ${remainingColor}`}
              style={{
                left: `${geometry.elapsedPercent}%`,
                width: `${geometry.remainingPercent}%`,
              }}
            />
          ) : null}
        </div>
        <TimelineMarker
          percent={0}
          label="Project start"
          dateLabel={formatTimelineDate(geometry.start)}
        />
        <TimelineMarker
          percent={geometry.todayPercent}
          label="Today"
          dateLabel={formatTimelineDate(geometry.today)}
        />
        <TimelineMarker
          percent={100}
          label="Target date"
          dateLabel={formatTimelineDate(geometry.end)}
        />
      </div>
    </div>
  );
}