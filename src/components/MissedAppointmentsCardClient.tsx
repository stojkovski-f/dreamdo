"use client";

import { updateTimeBlockAction } from "@/app/(main)/week/actions";
import {
  formatTimeBlockAgendaDate,
  formatTimeBlockStartLabel,
  timeBlockDisplayLabel,
  type TimeBlockRecord,
} from "@/lib/time-block";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

function CalendarGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden
    >
      <rect x="2.5" y="4" width="15" height="13.5" rx="1.5" />
      <path d="M6.5 2.5v3M13.5 2.5v3M2.5 8h15" />
    </svg>
  );
}

function MissedRow({
  block,
  onResolved,
}: {
  block: TimeBlockRecord;
  onResolved: () => void;
}) {
  const [, startTransition] = useTransition();

  const applyStatus = (status: "attended" | "archived") => {
    startTransition(async () => {
      await updateTimeBlockAction(block.id, { status });
      onResolved();
    });
  };

  const label = timeBlockDisplayLabel(block);
  const meta = `${formatTimeBlockAgendaDate(block.dateKey)} · Starts ${formatTimeBlockStartLabel(block.startMin)}`;

  return (
    <li className="border-b border-black/10 py-3 last:border-b-0 dark:border-white/10">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-4 shrink-0 text-violet-600 dark:text-violet-300">
          <CalendarGlyph className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="mt-0.5 text-xs text-zinc-500">{meta}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyStatus("attended")}
              className="rounded-md border border-black/15 bg-white px-3 py-1.5 text-xs font-medium text-foreground hover:bg-black/5 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-white/10"
            >
              attended
            </button>
            <button
              type="button"
              onClick={() => applyStatus("archived")}
              className="rounded-md border border-black/15 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-black/5 dark:border-white/15 dark:text-zinc-400 dark:hover:bg-white/10"
            >
              ignore
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function MissedAppointmentsCardClient({
  blocks: initialBlocks,
}: {
  blocks: TimeBlockRecord[];
}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [blocks, setBlocks] = useState(initialBlocks);

  useEffect(() => {
    setBlocks(initialBlocks);
  }, [initialBlocks]);

  const count = blocks.length;
  if (count === 0) return null;

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 text-left"
      >
        <span className="flex-1 text-base font-semibold tracking-tight text-foreground">
          Have you missed these appointments?
        </span>
        <span
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-black text-sm font-semibold tabular-nums text-white"
          aria-label={`${count} missed`}
        >
          {count}
        </span>
      </button>
      {expanded ? (
        <ul className="mt-3 border-t border-black/10 pt-1 dark:border-white/10">
          {blocks.map((block) => (
            <MissedRow
              key={block.id}
              block={block}
              onResolved={() => {
                setBlocks((current) =>
                  current.filter((item) => item.id !== block.id),
                );
                router.refresh();
              }}
            />
          ))}
        </ul>
      ) : null}
    </section>
  );
}