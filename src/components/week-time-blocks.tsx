"use client";

import type { WeekTaskItem } from "@/lib/week-page-data";
import {
  TIME_BLOCK_COLOR_IDS,
  TIME_BLOCK_STATUSES,
  type TimeBlockColorId,
  timeBlockIsFinished,
  type TimeBlockRecord,
  type TimeBlockStatus,
} from "@/lib/time-block";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export const WEEK_TIMELINE_START_HOUR = 6;
export const WEEK_TIMELINE_END_HOUR = 24;
const HOUR_SLOTS = WEEK_TIMELINE_END_HOUR - WEEK_TIMELINE_START_HOUR;
export const WEEK_TIMELINE_HOUR_HEIGHT_PX = 44;
export const WEEK_TIMELINE_HEIGHT_PX = HOUR_SLOTS * WEEK_TIMELINE_HOUR_HEIGHT_PX;
export const WEEK_TIMELINE_TOTAL_MINUTES = HOUR_SLOTS * 60;
export const WEEK_SNAP_MINUTES = 15;
export const WEEK_BLOCK_MIN_MINUTES = 15;
export const WEEK_BLOCK_DEFAULT_MINUTES = 60;
const MOVE_HOLD_MS = 350;
const MOVE_DRAG_THRESHOLD_PX = 4;

export const WEEK_BLOCK_COLOR_IDS = TIME_BLOCK_COLOR_IDS;
export type WeekBlockColorId = TimeBlockColorId;

const WEEK_BLOCK_COLOR_SWATCH: Record<WeekBlockColorId, string> = {
  violet: "bg-violet-200 dark:bg-violet-800",
  rose: "bg-rose-200 dark:bg-rose-900",
  sky: "bg-sky-200 dark:bg-sky-900",
  mint: "bg-emerald-200 dark:bg-emerald-900",
  peach: "bg-amber-200 dark:bg-amber-900",
};

function weekBlockSurfaceClasses(color: WeekBlockColorId, active: boolean) {
  const styles: Record<
    WeekBlockColorId,
    { idle: string; active: string; text: string; muted: string; handle: string }
  > = {
    violet: {
      idle: "border-violet-300/90 bg-violet-100/90 dark:border-violet-600 dark:bg-violet-950/50",
      active:
        "border-violet-500 bg-violet-100 ring-2 ring-violet-400/40 dark:border-violet-400 dark:bg-violet-950/60",
      text: "text-violet-950 dark:text-violet-100",
      muted: "text-violet-600/70 dark:text-violet-300/70",
      handle: "bg-violet-500/60 hover:bg-violet-600 dark:bg-violet-400/70",
    },
    rose: {
      idle: "border-rose-300/90 bg-rose-100/90 dark:border-rose-600 dark:bg-rose-950/50",
      active:
        "border-rose-500 bg-rose-100 ring-2 ring-rose-400/40 dark:border-rose-400 dark:bg-rose-950/60",
      text: "text-rose-950 dark:text-rose-100",
      muted: "text-rose-600/70 dark:text-rose-300/70",
      handle: "bg-rose-500/60 hover:bg-rose-600 dark:bg-rose-400/70",
    },
    sky: {
      idle: "border-sky-300/90 bg-sky-100/90 dark:border-sky-600 dark:bg-sky-950/50",
      active:
        "border-sky-500 bg-sky-100 ring-2 ring-sky-400/40 dark:border-sky-400 dark:bg-sky-950/60",
      text: "text-sky-950 dark:text-sky-100",
      muted: "text-sky-600/70 dark:text-sky-300/70",
      handle: "bg-sky-500/60 hover:bg-sky-600 dark:bg-sky-400/70",
    },
    mint: {
      idle: "border-emerald-300/90 bg-emerald-100/90 dark:border-emerald-600 dark:bg-emerald-950/50",
      active:
        "border-emerald-500 bg-emerald-100 ring-2 ring-emerald-400/40 dark:border-emerald-400 dark:bg-emerald-950/60",
      text: "text-emerald-950 dark:text-emerald-100",
      muted: "text-emerald-600/70 dark:text-emerald-300/70",
      handle: "bg-emerald-500/60 hover:bg-emerald-600 dark:bg-emerald-400/70",
    },
    peach: {
      idle: "border-amber-300/90 bg-amber-100/90 dark:border-amber-600 dark:bg-amber-950/50",
      active:
        "border-amber-500 bg-amber-100 ring-2 ring-amber-400/40 dark:border-amber-400 dark:bg-amber-950/60",
      text: "text-amber-950 dark:text-amber-100",
      muted: "text-amber-700/70 dark:text-amber-200/70",
      handle: "bg-amber-500/60 hover:bg-amber-600 dark:bg-amber-400/70",
    },
  };
  const tone = styles[color];
  return {
    shell: active ? tone.active : tone.idle,
    text: tone.text,
    muted: tone.muted,
    handle: tone.handle,
  };
}

export type WeekTimeBlock = TimeBlockRecord;

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

function snapToTimeline(minutes: number) {
  return Math.round(minutes / WEEK_SNAP_MINUTES) * WEEK_SNAP_MINUTES;
}

function minutesFromPointerY(clientY: number, columnEl: HTMLElement) {
  const rect = columnEl.getBoundingClientRect();
  const y = Math.max(0, Math.min(clientY - rect.top, rect.height));
  return snapToTimeline((y / rect.height) * WEEK_TIMELINE_TOTAL_MINUTES);
}

function formatMinutesLabel(minutesFromStart: number) {
  const totalMinutes = WEEK_TIMELINE_START_HOUR * 60 + minutesFromStart;
  const hour24 = Math.floor(totalMinutes / 60) % 24;
  const minute = totalMinutes % 60;
  const hour12 = hour24 % 12 || 12;
  const suffix = hour24 < 12 ? "am" : "pm";
  return minute === 0
    ? `${hour12}${suffix}`
    : `${hour12}:${String(minute).padStart(2, "0")}${suffix}`;
}

function parseTimeToMinutesFromStart(raw: string): number | null {
  const s = raw.trim().toLowerCase().replace(/\s+/g, "");
  if (!s) return null;

  const minClock = WEEK_TIMELINE_START_HOUR * 60;
  const maxClock = WEEK_TIMELINE_END_HOUR * 60;

  const toMinutesFromStart = (hour24: number, minute: number) => {
    if (minute < 0 || minute > 59 || hour24 < 0 || hour24 > 24) return null;
    const clock = hour24 * 60 + minute;
    if (clock < minClock || clock > maxClock) return null;
    return clock - minClock;
  };

  const toHour12 = (hour: number, meridiem: string) => {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === "am") return hour === 12 ? 0 : hour;
    return hour === 12 ? 12 : hour + 12;
  };

  let match = s.match(/^(\d{1,2}):(\d{2})(am|pm)$/);
  if (match) {
    const hour = toHour12(Number(match[1]), match[3]);
    if (hour === null) return null;
    return toMinutesFromStart(hour, Number(match[2]));
  }

  match = s.match(/^(\d{1,2})(am|pm)$/);
  if (match) {
    const hour = toHour12(Number(match[1]), match[2]);
    if (hour === null) return null;
    return toMinutesFromStart(hour, 0);
  }

  if (!s.includes("am") && !s.includes("pm")) {
    match = s.match(/^(\d{1,2})(?::(\d{2}))?$/);
    if (match) {
      const hour = Number(match[1]);
      const minute = match[2] ? Number(match[2]) : 0;
      return toMinutesFromStart(hour, minute);
    }
  }

  return null;
}

function clampBlockTimes(
  startMin: number,
  endMin: number,
  edited: "start" | "end",
): { startMin: number; endMin: number } {
  let start = snapToTimeline(startMin);
  let end = snapToTimeline(endMin);
  start = Math.max(0, Math.min(start, WEEK_TIMELINE_TOTAL_MINUTES - WEEK_BLOCK_MIN_MINUTES));
  end = Math.max(WEEK_BLOCK_MIN_MINUTES, Math.min(end, WEEK_TIMELINE_TOTAL_MINUTES));

  if (edited === "start") {
    if (end - start < WEEK_BLOCK_MIN_MINUTES) {
      end = Math.min(start + WEEK_BLOCK_MIN_MINUTES, WEEK_TIMELINE_TOTAL_MINUTES);
    }
    if (start >= end) {
      start = Math.max(0, end - WEEK_BLOCK_MIN_MINUTES);
    }
  } else {
    if (end - start < WEEK_BLOCK_MIN_MINUTES) {
      start = Math.max(0, end - WEEK_BLOCK_MIN_MINUTES);
    }
    if (end <= start) {
      end = Math.min(WEEK_TIMELINE_TOTAL_MINUTES, start + WEEK_BLOCK_MIN_MINUTES);
    }
  }

  return { startMin: start, endMin: end };
}

const timeInputClass =
  "w-[5.25rem] rounded border border-transparent bg-transparent px-1 py-0.5 text-xs font-medium text-zinc-600 outline-none hover:border-black/10 focus:border-black/15 focus:bg-white dark:text-zinc-400 dark:hover:border-white/10 dark:focus:border-white/15 dark:focus:bg-zinc-900";

function WeekTimeMinutesInput({
  minutes,
  label,
  onCommit,
  onNudge,
}: {
  minutes: number;
  label: string;
  onCommit: (next: number) => void;
  onNudge: (deltaMinutes: number) => void;
}) {
  const [draft, setDraft] = useState(() => formatMinutesLabel(minutes));

  useEffect(() => {
    setDraft(formatMinutesLabel(minutes));
  }, [minutes]);

  const commit = () => {
    const parsed = parseTimeToMinutesFromStart(draft);
    if (parsed === null) {
      setDraft(formatMinutesLabel(minutes));
      return;
    }
    onCommit(parsed);
  };

  const stepButtonClass =
    "flex size-4 items-center justify-center rounded text-[10px] leading-none text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10";

  return (
    <div className="flex items-center gap-0.5">
      <input
        type="text"
        aria-label={label}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
            (event.target as HTMLInputElement).blur();
          }
          if (event.key === "Escape") {
            setDraft(formatMinutesLabel(minutes));
            (event.target as HTMLInputElement).blur();
          }
        }}
        className={timeInputClass}
        spellCheck={false}
      />
      <div className="flex flex-col">
        <button
          type="button"
          className={stepButtonClass}
          aria-label={`Increase ${label}`}
          onClick={() => onNudge(WEEK_SNAP_MINUTES)}
        >
          ▲
        </button>
        <button
          type="button"
          className={stepButtonClass}
          aria-label={`Decrease ${label}`}
          onClick={() => onNudge(-WEEK_SNAP_MINUTES)}
        >
          ▼
        </button>
      </div>
    </div>
  );
}

export function WeekTimeBlockEditorPanel({
  block,
  anchorEl,
  openOnLeft,
  panelRef,
  onUpdate,
  onDelete,
  onDone,
}: {
  block: WeekTimeBlock;
  anchorEl: HTMLElement | null;
  openOnLeft: boolean;
  panelRef: React.RefObject<HTMLDivElement | null>;
  onUpdate: (
    patch: Partial<
      Pick<
        WeekTimeBlock,
        | "description"
        | "isEvent"
        | "location"
        | "eventLink"
        | "startMin"
        | "endMin"
        | "color"
        | "status"
      >
    >,
  ) => void;
  onDelete: () => void;
  onDone: () => void;
}) {
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null,
  );
  const [portalReady, setPortalReady] = useState(false);

  const PANEL_WIDTH = 288;
  const VIEW_MARGIN = 8;

  const placePanelBesideAnchor = useCallback(
    (anchorRect: DOMRect, panelHeight: number, sideLeft: boolean) => {
      let left = sideLeft
        ? anchorRect.left - PANEL_WIDTH - VIEW_MARGIN
        : anchorRect.right + VIEW_MARGIN;
      left = Math.max(
        VIEW_MARGIN,
        Math.min(left, window.innerWidth - PANEL_WIDTH - VIEW_MARGIN),
      );
      const anchorCenterY = anchorRect.top + anchorRect.height / 2;
      const top = anchorCenterY - panelHeight / 2;
      return { top, left };
    },
    [],
  );

  const frozenPositionRef = useRef<{ top: number; left: number } | null>(null);

  const lockPanelPosition = useCallback(() => {
    if (!anchorEl) return;
    const panelHeight = panelRef.current?.offsetHeight ?? 320;
    const rect = anchorEl.getBoundingClientRect();
    const next = placePanelBesideAnchor(rect, panelHeight, openOnLeft);
    frozenPositionRef.current = next;
    setPosition(next);
  }, [anchorEl, openOnLeft, panelRef, placePanelBesideAnchor]);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useLayoutEffect(() => {
    if (!anchorEl) {
      frozenPositionRef.current = null;
      setPosition(null);
      return;
    }
    lockPanelPosition();
    const frame = requestAnimationFrame(lockPanelPosition);
    return () => cancelAnimationFrame(frame);
  }, [anchorEl, openOnLeft, block.id, lockPanelPosition]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => descriptionRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [block.id]);

  if (!portalReady || !anchorEl || !position) return null;

  return createPortal(
    <div
      ref={panelRef}
      data-week-block-editor
      className="fixed z-[100] flex w-72 flex-col rounded-lg border border-black/10 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-zinc-900"
      style={{ top: position.top, left: position.left }}
    >
      <div className="flex items-center gap-1 text-xs font-medium text-zinc-500">
        <WeekTimeMinutesInput
          minutes={block.startMin}
          label="Start time"
          onCommit={(nextStart) => {
            const { startMin, endMin } = clampBlockTimes(
              nextStart,
              block.endMin,
              "start",
            );
            onUpdate({ startMin, endMin });
          }}
          onNudge={(delta) => {
            const { startMin, endMin } = clampBlockTimes(
              block.startMin + delta,
              block.endMin,
              "start",
            );
            onUpdate({ startMin, endMin });
          }}
        />
        <span aria-hidden>–</span>
        <WeekTimeMinutesInput
          minutes={block.endMin}
          label="End time"
          onCommit={(nextEnd) => {
            const { startMin, endMin } = clampBlockTimes(
              block.startMin,
              nextEnd,
              "end",
            );
            onUpdate({ startMin, endMin });
          }}
          onNudge={(delta) => {
            const { startMin, endMin } = clampBlockTimes(
              block.startMin,
              block.endMin + delta,
              "end",
            );
            onUpdate({ startMin, endMin });
          }}
        />
      </div>
      <label className="mt-3 block text-sm">
        Plan
        <textarea
          ref={descriptionRef}
          rows={3}
          value={block.description}
          onChange={(event) => onUpdate({ description: event.target.value })}
          className={fieldClass}
          placeholder="What will you do in this time?"
        />
      </label>
      <label className="mt-3 block text-sm">
        Status
        <select
          value={block.status ?? "scheduled"}
          onChange={(event) =>
            onUpdate({ status: event.target.value as TimeBlockStatus })
          }
          className={`${fieldClass} mt-1`}
        >
          {TIME_BLOCK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <div
        className="mt-3 flex items-center gap-2"
        role="radiogroup"
        aria-label="Block color"
      >
        {WEEK_BLOCK_COLOR_IDS.map((colorId) => (
          <button
            key={colorId}
            type="button"
            role="radio"
            aria-checked={(block.color ?? "violet") === colorId}
            aria-label={`Color ${colorId}`}
            onClick={() => onUpdate({ color: colorId })}
            className={`size-6 rounded-full ${WEEK_BLOCK_COLOR_SWATCH[colorId]} ${
              (block.color ?? "violet") === colorId
                ? "ring-2 ring-foreground/40 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900"
                : "hover:scale-105"
            }`}
          />
        ))}
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={block.isEvent}
          onChange={(event) =>
            onUpdate({
              isEvent: event.target.checked,
              location: event.target.checked ? block.location : "",
              eventLink: event.target.checked ? block.eventLink : "",
            })
          }
          className="size-4"
        />
        is event
      </label>
      {block.isEvent ? (
        <>
          <label className="mt-3 block text-sm">
            Location
            <input
              type="text"
              value={block.location}
              onChange={(event) => onUpdate({ location: event.target.value })}
              className={fieldClass}
              placeholder="Where?"
            />
          </label>
          <label className="mt-3 block text-sm">
            Link
            <input
              type="url"
              value={block.eventLink}
              onChange={(event) => onUpdate({ eventLink: event.target.value })}
              className={fieldClass}
              placeholder="https://..."
            />
          </label>
        </>
      ) : null}
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onDelete}
          className="rounded-md px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-md px-3 py-1.5 text-sm text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
        >
          Done
        </button>
      </div>
    </div>,
    document.body,
  );
}

function timelineColumnFromPoint(clientX: number, clientY: number) {
  const el = document
    .elementFromPoint(clientX, clientY)
    ?.closest("[data-timeline-day]") as HTMLElement | null;
  if (!el?.dataset.dateKey) return null;
  return {
    column: el,
    dateKey: el.dataset.dateKey,
    dayIndex: Number(el.dataset.dayIndex ?? 0),
  };
}

function WeekTimeBlockItem({
  block,
  active,
  onActivate,
  onResize,
  onMove,
  onAnchor,
}: {
  block: WeekTimeBlock;
  active: boolean;
  onActivate: (el: HTMLDivElement) => void;
  onResize: (id: string, startMin: number, endMin: number) => void;
  onMove: (
    id: string,
    dateKey: string,
    startMin: number,
    endMin: number,
    dayIndex: number,
  ) => void;
  onAnchor: (el: HTMLDivElement | null) => void;
}) {
  const blockRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const resizeDragRef = useRef<{
    edge: "top" | "bottom";
    startMin: number;
    endMin: number;
    column: HTMLElement;
  } | null>(null);

  useEffect(() => {
    if (active && blockRef.current) onAnchor(blockRef.current);
    if (!active) onAnchor(null);
  }, [active, onAnchor, block.startMin, block.endMin]);

  const topPct = (block.startMin / WEEK_TIMELINE_TOTAL_MINUTES) * 100;
  const heightPct =
    ((block.endMin - block.startMin) / WEEK_TIMELINE_TOTAL_MINUTES) * 100;
  const surface = weekBlockSurfaceClasses(block.color ?? "violet", active);
  const finished = timeBlockIsFinished(block.status ?? "scheduled");

  const endResizeDrag = useCallback(() => {
    resizeDragRef.current = null;
    document.body.style.removeProperty("user-select");
  }, []);

  const onHandlePointerDown = (
    edge: "top" | "bottom",
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    event.stopPropagation();
    event.preventDefault();
    const column = event.currentTarget.closest(
      "[data-timeline-day]",
    ) as HTMLElement | null;
    if (!column) return;

    resizeDragRef.current = {
      edge,
      startMin: block.startMin,
      endMin: block.endMin,
      column,
    };
    document.body.style.userSelect = "none";

    const onPointerMove = (ev: PointerEvent) => {
      const drag = resizeDragRef.current;
      if (!drag) return;
      const minutes = minutesFromPointerY(ev.clientY, drag.column);
      if (drag.edge === "top") {
        const nextStart = Math.max(
          0,
          Math.min(minutes, drag.endMin - WEEK_BLOCK_MIN_MINUTES),
        );
        onResize(block.id, nextStart, drag.endMin);
      } else {
        const nextEnd = Math.min(
          WEEK_TIMELINE_TOTAL_MINUTES,
          Math.max(minutes, drag.startMin + WEEK_BLOCK_MIN_MINUTES),
        );
        onResize(block.id, drag.startMin, nextEnd);
      }
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      endResizeDrag();
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const onBodyPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-resize-handle]")) return;
    event.stopPropagation();
    const el = blockRef.current;
    if (!el) return;

    const duration = block.endMin - block.startMin;
    const grabOffsetY = event.clientY - el.getBoundingClientRect().top;
    let holdReady = false;
    let dragging = false;

    const holdTimer = window.setTimeout(() => {
      holdReady = true;
    }, MOVE_HOLD_MS);

    const onPointerMove = (ev: PointerEvent) => {
      if (!holdReady) return;
      if (!dragging) {
        if (
          Math.abs(ev.clientX - event.clientX) < MOVE_DRAG_THRESHOLD_PX &&
          Math.abs(ev.clientY - event.clientY) < MOVE_DRAG_THRESHOLD_PX
        ) {
          return;
        }
        dragging = true;
        setIsDragging(true);
        document.body.style.userSelect = "none";
        el.style.pointerEvents = "none";
        el.setPointerCapture(event.pointerId);
      }

      const hit = timelineColumnFromPoint(ev.clientX, ev.clientY);
      if (!hit) return;
      const { column, dateKey, dayIndex } = hit;
      const rect = column.getBoundingClientRect();
      const startY = ev.clientY - rect.top - grabOffsetY;
      let startMin = snapToTimeline(
        (startY / rect.height) * WEEK_TIMELINE_TOTAL_MINUTES,
      );
      startMin = Math.max(
        0,
        Math.min(startMin, WEEK_TIMELINE_TOTAL_MINUTES - duration),
      );
      onMove(block.id, dateKey, startMin, startMin + duration, dayIndex);
    };

    const onPointerUp = () => {
      window.clearTimeout(holdTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.body.style.removeProperty("user-select");
      el.style.removeProperty("pointer-events");
      setIsDragging(false);
      if (!dragging && !holdReady) onActivate(el);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  return (
    <div
      ref={blockRef}
      data-time-block
      data-block-id={block.id}
      onPointerDown={onBodyPointerDown}
      className={`absolute inset-x-1.5 z-[2] flex min-h-[22px] flex-col rounded-md border px-1.5 py-1 text-left shadow-sm ${
        isDragging ? "cursor-grabbing opacity-90" : "cursor-grab"
      } ${surface.shell} ${finished ? "opacity-70" : ""}`}
      style={{ top: `${topPct}%`, height: `${heightPct}%` }}
    >
      {active ? (
        <div
          data-resize-handle
          role="separator"
          aria-label="Resize block start"
          onPointerDown={(event) => onHandlePointerDown("top", event)}
          className={`mx-0 mb-0.5 h-1.5 shrink-0 cursor-ns-resize rounded-full ${surface.handle}`}
        />
      ) : null}
      <div
        className={`min-h-0 flex-1 overflow-hidden text-[11px] leading-snug ${surface.text}`}
      >
        {block.description.trim() ? (
          <span
            className={`line-clamp-4 whitespace-pre-wrap ${finished ? "line-through" : ""}`}
          >
            {block.description}
          </span>
        ) : (
          <span className={`${surface.muted} ${finished ? "line-through" : ""}`}>
            {block.isEvent ? "Event" : "Time block"}
          </span>
        )}
        {block.isEvent && block.location.trim() && !active ? (
          <span className={`mt-0.5 block truncate text-[10px] opacity-80 ${surface.text}`}>
            {block.location}
          </span>
        ) : null}
      </div>
      {active ? (
        <div
          data-resize-handle
          role="separator"
          aria-label="Resize block end"
          onPointerDown={(event) => onHandlePointerDown("bottom", event)}
          className={`mx-0 mt-0.5 h-1.5 shrink-0 cursor-ns-resize rounded-full ${surface.handle}`}
        />
      ) : null}
    </div>
  );
}

export function WeekDayTimeline({
  columnClassName = "",
  dateKey,
  dayIndex,
  blocks,
  isToday,
  timedTasks,
  activeBlockId,
  onCreateBlock,
  onResizeBlock,
  onMoveBlock,
  onActivateBlock,
  onAnchorBlock,
  renderTaskChip,
  renderCurrentTimeLine,
  renderGridLines,
}: {
  columnClassName?: string;
  dateKey: string;
  dayIndex: number;
  blocks: WeekTimeBlock[];
  isToday: boolean;
  timedTasks: WeekTaskItem[];
  activeBlockId: string | null;
  onCreateBlock: (
    dateKey: string,
    startMin: number,
    endMin: number,
    dayIndex: number,
  ) => void;
  onResizeBlock: (id: string, startMin: number, endMin: number) => void;
  onMoveBlock: (
    id: string,
    dateKey: string,
    startMin: number,
    endMin: number,
    dayIndex: number,
  ) => void;
  onActivateBlock: (id: string, el: HTMLDivElement, dayIndex: number) => void;
  onAnchorBlock: (el: HTMLDivElement | null) => void;
  renderTaskChip: (task: WeekTaskItem) => React.ReactNode;
  renderCurrentTimeLine: () => React.ReactNode;
  renderGridLines: () => React.ReactNode;
}) {
  const onColumnPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (activeBlockId) return;
    const target = event.target as HTMLElement;
    if (
      target.closest("[data-time-block]") ||
      target.closest("[data-week-task]") ||
      target.closest("[data-week-block-editor]")
    ) {
      return;
    }
    const column = event.currentTarget;
    const minutes = minutesFromPointerY(event.clientY, column);
    const startMin = Math.max(
      0,
      Math.min(
        minutes,
        WEEK_TIMELINE_TOTAL_MINUTES - WEEK_BLOCK_DEFAULT_MINUTES,
      ),
    );
    onCreateBlock(
      dateKey,
      startMin,
      startMin + WEEK_BLOCK_DEFAULT_MINUTES,
      dayIndex,
    );
  };

  return (
    <div
      data-timeline-day
      data-date-key={dateKey}
      data-day-index={dayIndex}
      onPointerDown={onColumnPointerDown}
      className={`relative cursor-cell overflow-hidden border-l border-black/10 dark:border-white/10 ${columnClassName} ${
        isToday ? "bg-black/[0.03] dark:bg-white/[0.04]" : ""
      }`}
      style={{ height: WEEK_TIMELINE_HEIGHT_PX }}
    >
      {renderGridLines()}
      {isToday ? renderCurrentTimeLine() : null}

      {blocks.map((block) => (
        <WeekTimeBlockItem
          key={block.id}
          block={block}
          active={block.id === activeBlockId}
          onActivate={(el) => onActivateBlock(block.id, el, dayIndex)}
          onResize={onResizeBlock}
          onMove={onMoveBlock}
          onAnchor={block.id === activeBlockId ? onAnchorBlock : () => {}}
        />
      ))}

      {timedTasks.map((task) => {
        const at = new Date(task.scheduledAtIso);
        let minutes =
          at.getHours() * 60 + at.getMinutes() - WEEK_TIMELINE_START_HOUR * 60;
        if (minutes < 0) minutes = 0;
        if (minutes > WEEK_TIMELINE_TOTAL_MINUTES - 15) {
          minutes = WEEK_TIMELINE_TOTAL_MINUTES - 15;
        }
        const topPct = (minutes / WEEK_TIMELINE_TOTAL_MINUTES) * 100;
        return (
          <div
            key={task.id}
            data-week-task
            className="pointer-events-auto absolute inset-x-1 z-[4]"
            style={{ top: `${topPct}%` }}
          >
            {renderTaskChip(task)}
          </div>
        );
      })}
    </div>
  );
}