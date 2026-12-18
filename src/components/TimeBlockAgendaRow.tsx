"use client";

import {
  deleteTimeBlockAction,
  updateTimeBlockAction,
} from "@/app/(main)/week/actions";
import {
  dateFromDateKey,
  dateKeyFromDate,
  startOfWeekMonday,
} from "@/lib/calendar-dates";
import {
  formatTimeBlockAgendaDate,
  formatTimeBlockStartLabel,
  timeBlockCanRevertAttendedToScheduled,
  timeBlockDisplayLabel,
  timeBlockIsFinished,
  type TimeBlockAgendaVariant,
  type TimeBlockRecord,
  type TimeBlockStatus,
} from "@/lib/time-block";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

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

function weekHrefForBlock(block: TimeBlockRecord) {
  const monday = startOfWeekMonday(dateFromDateKey(block.dateKey));
  return `/week?week=${dateKeyFromDate(monday)}&block=${block.id}`;
}

function TimeBlockMenu({
  block,
  onStatus,
  onDelete,
}: {
  block: TimeBlockRecord;
  onStatus: (status: TimeBlockStatus) => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const finished = timeBlockIsFinished(block.status);
  const canRevertToScheduled = timeBlockCanRevertAttendedToScheduled(block);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-label="time block options"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="flex size-7 items-center justify-center gap-0.5 rounded-md text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
      >
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-1 min-w-40 rounded-md border border-black/10 bg-white py-1 shadow-sm dark:border-white/10 dark:bg-zinc-900"
        >
          <Link
            href={weekHrefForBlock(block)}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
          >
            edit
          </Link>
          {canRevertToScheduled ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onStatus("scheduled");
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              mark as scheduled
            </button>
          ) : null}
          {!finished ? (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onStatus("attended");
                }}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
              >
                mark attended
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onStatus("missed");
                }}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
              >
                mark missed
              </button>
            </>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            delete
          </button>
        </div>
      ) : null}
    </div>
  );
}

function agendaMeta(
  block: TimeBlockRecord,
  variant: TimeBlockAgendaVariant,
): string | null {
  if (block.status === "scheduled" && variant === "today") {
    return `Starts ${formatTimeBlockStartLabel(block.startMin)}`;
  }
  if (block.status === "scheduled" && variant === "upcoming") {
    return formatTimeBlockAgendaDate(block.dateKey);
  }
  return null;
}

export function TimeBlockAgendaRow({
  block,
  asListItem = true,
  variant = "today",
}: {
  block: TimeBlockRecord;
  asListItem?: boolean;
  variant?: TimeBlockAgendaVariant;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const finished = timeBlockIsFinished(block.status);
  const label = timeBlockDisplayLabel(block);
  const meta = agendaMeta(block, variant);

  const row = (
    <>
      <span className="flex size-4 shrink-0 items-center justify-center text-violet-600 dark:text-violet-300">
        <CalendarGlyph className="size-4" />
      </span>
      <span
        className={`min-w-0 flex-1 text-sm ${
          finished
            ? "text-zinc-400 line-through dark:text-zinc-500"
            : "text-foreground"
        }`}
      >
        <span className="block truncate">{label}</span>
        {meta ? (
          <span
            className={`block text-xs ${
              finished ? "text-zinc-400/90" : "text-zinc-500"
            }`}
          >
            {meta}
          </span>
        ) : null}
      </span>
      <TimeBlockMenu
        block={block}
        onStatus={(status) => {
          startTransition(async () => {
            await updateTimeBlockAction(block.id, { status });
            router.refresh();
          });
        }}
        onDelete={() => {
          startTransition(async () => {
            await deleteTimeBlockAction(block.id);
            router.refresh();
          });
        }}
      />
    </>
  );

  if (!asListItem) return row;

  return (
    <li className="flex items-center gap-3 border-b border-black/10 py-2 dark:border-white/10">
      {row}
    </li>
  );
}