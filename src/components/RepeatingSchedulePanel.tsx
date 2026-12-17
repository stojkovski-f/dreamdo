"use client";

import { InfoTip } from "@/components/FieldLabelTip";
import {
  encodeRepeatingScheduleFromCurrent,
  monthWeekLabels,
  parseRepeatingMonthWeeks,
  parseRepeatingPattern,
  type RepeatingMonthlySettings,
} from "@/lib/task-repeating";
import { useEffect, useState } from "react";

export type RepeatingScheduleSavePayload = {
  pattern: string;
  repeatingMonthly: boolean;
  repeatingMonthWeeks: boolean[];
};

const MONTH_WEEK_TIP =
  "Weeks are day-of-month bands, not calendar rows: I = 1–7, II = 8–14, III = 15–21, IV = 22 to month end.";

export function RepeatingSchedulePanel({
  repeating,
  repeatingMonthly,
  repeatingMonthWeeks,
  open,
  onSave,
}: {
  repeating: string;
  open: boolean;
  onSave: (payload: RepeatingScheduleSavePayload) => void;
} & RepeatingMonthlySettings) {
  const [days, setDays] = useState(() =>
    parseRepeatingPattern(repeating).map((day) => day.scheduled),
  );
  const [monthly, setMonthly] = useState(repeatingMonthly);
  const [monthWeeks, setMonthWeeks] = useState(() =>
    parseRepeatingMonthWeeks(repeatingMonthWeeks),
  );

  useEffect(() => {
    if (!open) {
      setDays(parseRepeatingPattern(repeating).map((day) => day.scheduled));
      setMonthly(repeatingMonthly);
      setMonthWeeks(parseRepeatingMonthWeeks(repeatingMonthWeeks));
    }
  }, [repeating, repeatingMonthly, repeatingMonthWeeks, open]);

  const labels = parseRepeatingPattern(repeating).map((day) => day.label);

  function dayRow(index: number) {
    const label = labels[index];
    return (
      <li key={label}>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={days[index]}
            onChange={(event) => {
              setDays((current) =>
                current.map((active, i) =>
                  i === index ? event.target.checked : active,
                ),
              );
            }}
            className="size-3.5"
          />
          {label}
        </label>
      </li>
    );
  }

  return (
    <>
      <p className="text-xs font-medium text-zinc-500">Repeat weekly</p>
      <div className="mt-2 flex gap-4">
        <ul className="min-w-0 flex-1 space-y-1">{[0, 1, 2, 3].map(dayRow)}</ul>
        <ul className="min-w-0 flex-1 space-y-1">{[4, 5, 6].map(dayRow)}</ul>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/10 pt-3 dark:border-white/10">
        <span className="text-sm">Repeat monthly</span>
        <button
          type="button"
          role="switch"
          aria-checked={monthly}
          onClick={() => setMonthly((value) => !value)}
          className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
            monthly
              ? "bg-green-600 dark:bg-green-500"
              : "bg-zinc-300 dark:bg-zinc-600"
          }`}
        >
          <span
            className={`absolute top-0.5 size-4 rounded-full bg-white transition-[left] ${
              monthly ? "left-[18px]" : "left-0.5"
            }`}
          />
        </button>
      </div>

      {monthly ? (
        <div className="mt-3">
          <div className="flex items-center gap-1">
            <p className="text-xs font-medium text-zinc-500">Week</p>
            <InfoTip text={MONTH_WEEK_TIP} />
          </div>
          <div className="mt-2 flex gap-1">
            {monthWeekLabels.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={monthWeeks[index]}
                onClick={() => {
                  setMonthWeeks((current) =>
                    current.map((on, i) => (i === index ? !on : on)),
                  );
                }}
                className={`min-w-0 flex-1 rounded-md border px-1 py-1 text-xs tabular-nums ${
                  monthWeeks[index]
                    ? "border-foreground bg-foreground text-background"
                    : "border-black/15 text-zinc-600 hover:bg-black/5 dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => {
          onSave({
            pattern: encodeRepeatingScheduleFromCurrent(repeating, days),
            repeatingMonthly: monthly,
            repeatingMonthWeeks: monthWeeks,
          });
        }}
        className="mt-3 w-full rounded-md border border-black/15 px-2 py-1.5 text-xs dark:border-white/15"
      >
        save
      </button>
    </>
  );
}