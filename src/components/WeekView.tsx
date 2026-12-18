"use client";

import type { WeekTaskItem } from "@/lib/week-page-data";
import {
  dateKeyFromDate,
  formatWeekPageTitle,
  startOfDayLocal,
  weekDayDates,
} from "@/lib/calendar-dates";
import {
  WeekDayTimeline,
  WeekTimeBlockEditorPanel,
  WEEK_TIMELINE_HEIGHT_PX,
  type WeekTimeBlock,
} from "@/components/week-time-blocks";
import {
  createTimeBlockAction,
  deleteTimeBlockAction,
  updateTimeBlockAction,
} from "@/app/(main)/week/actions";
import type { TimeBlockRecord } from "@/lib/time-block";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const WEEK_GRID_CLASS =
  "grid grid-cols-[3.25rem_repeat(7,minmax(0,1fr))] max-md:grid-cols-[3.25rem_repeat(7,var(--week-day-col))]";
const WEEK_SCROLL_CLASS =
  "mt-6 overflow-x-auto max-md:-mx-4 max-md:px-4 max-md:snap-x max-md:snap-mandatory max-md:scroll-smooth max-md:overscroll-x-contain max-md:[scroll-padding-left:3.25rem] [-webkit-overflow-scrolling:touch]";
const WEEK_INNER_CLASS =
  "overflow-hidden rounded-sm border border-black/10 min-w-[640px] max-md:min-w-0 max-md:w-[calc(3.25rem+7*var(--week-day-col))] dark:border-white/10";
const WEEK_TIME_COLUMN_CLASS =
  "max-md:sticky max-md:left-0 max-md:z-20 max-md:bg-background max-md:shadow-[4px_0_12px_-6px_rgba(0,0,0,0.12)] dark:max-md:shadow-[4px_0_12px_-6px_rgba(0,0,0,0.45)]";
const WEEK_DAY_COLUMN_CLASS = "max-md:snap-start max-md:[scroll-snap-stop:normal]";
const START_HOUR = 6;
const END_HOUR = 24;
const HOUR_SLOTS = END_HOUR - START_HOUR;
const HOUR_HEIGHT_PX = 44;
const QUARTER_HOUR_HEIGHT_PX = HOUR_HEIGHT_PX / 4;
const QUARTER_HOUR_SLOTS = HOUR_SLOTS * 4;
const TIMELINE_HEIGHT_PX = HOUR_SLOTS * HOUR_HEIGHT_PX;
const TOTAL_MINUTES = HOUR_SLOTS * 60;

function timelineGridLines(variant: "time" | "day") {
  return Array.from({ length: QUARTER_HOUR_SLOTS }, (_, i) => {
    const slot = i + 1;
    const top = slot * QUARTER_HOUR_HEIGHT_PX;
    const fullHour = slot % 4 === 0;
    const halfHour = slot % 2 === 0;
    if (variant === "time") {
      return (
        <div
          key={slot}
          className={`pointer-events-none absolute right-0 border-t ${
            fullHour
              ? "inset-x-0 border-black/20 dark:border-white/20"
              : halfHour
                ? "left-3 border-black/[0.06] dark:border-white/[0.06]"
                : "left-3 border-transparent"
          }`}
          style={{ top }}
          aria-hidden
        />
      );
    }
    return (
      <div
        key={slot}
        data-quarter-slot={slot}
        className={`pointer-events-none absolute inset-x-0 border-t ${
          fullHour
            ? "border-black/[0.12] dark:border-white/[0.12]"
            : "border-transparent"
        }`}
        style={{ top }}
        aria-hidden
      />
    );
  });
}

function weekParamFromDate(date: Date) {
  return dateKeyFromDate(date);
}

function formatHourLabel(hour: number) {
  if (hour === 24) return "12am";
  const h = hour % 12 || 12;
  const suffix = hour < 12 ? "am" : "pm";
  return `${h}${suffix}`;
}

function isDateOnlySchedule(date: Date) {
  return date.getHours() === 0 && date.getMinutes() === 0;
}

function minutesFromTimelineStart(date: Date) {
  return date.getHours() * 60 + date.getMinutes() - START_HOUR * 60;
}

function CurrentTimeLine() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const sync = () => setNow(new Date());
    sync();
    const id = window.setInterval(sync, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const minutes = minutesFromTimelineStart(now);
  if (minutes < 0 || minutes > TOTAL_MINUTES) return null;

  const topPct = (minutes / TOTAL_MINUTES) * 100;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 z-[3]"
      style={{ top: `${topPct}%` }}
      aria-hidden
    >
      <div className="border-t border-red-500 dark:border-red-400" />
    </div>
  );
}

function groupTasksByDateKey(tasks: WeekTaskItem[]) {
  const map = new Map<string, WeekTaskItem[]>();
  for (const task of tasks) {
    const bucket = map.get(task.dateKey);
    if (bucket) bucket.push(task);
    else map.set(task.dateKey, [task]);
  }
  return map;
}

function TaskChip({
  task,
  wrap = false,
}: {
  task: WeekTaskItem;
  wrap?: boolean;
}) {
  const done = task.checked >= task.count;
  return (
    <Link
      href={task.projectId ? `/projects/${task.projectId}` : "/tasks"}
      className={`block rounded border px-1.5 py-1 text-[11px] leading-snug shadow-sm ${
        wrap ? "whitespace-normal break-words" : "truncate"
      } ${
        done
          ? "border-black/10 bg-zinc-100 text-zinc-400 line-through dark:border-white/10 dark:bg-zinc-800"
          : "border-blue-200/80 bg-blue-50 text-blue-950 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-100 dark:hover:bg-blue-950/80"
      }`}
      title={task.projectName ? `${task.name} · ${task.projectName}` : task.name}
    >
      {task.name}
    </Link>
  );
}

function scheduleDescriptionSave(
  timers: Map<string, ReturnType<typeof setTimeout>>,
  id: string,
  block: TimeBlockRecord,
) {
  const existing = timers.get(id);
  if (existing) clearTimeout(existing);
  timers.set(
    id,
    setTimeout(() => {
      void updateTimeBlockAction(id, block);
      timers.delete(id);
    }, 400),
  );
}

export function WeekView({
  weekStartMonday,
  tasks,
  timeBlocks: initialTimeBlocks,
  initialEditBlockId = null,
  initialFocusDayKey = null,
}: {
  weekStartMonday: Date;
  tasks: WeekTaskItem[];
  timeBlocks: TimeBlockRecord[];
  initialEditBlockId?: string | null;
  initialFocusDayKey?: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryEditDismissedRef = useRef(false);

  const clearBlockQueryParam = useCallback(() => {
    if (!searchParams.get("block")) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("block");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const prevWeekKey = weekParamFromDate(
    new Date(
      weekStartMonday.getFullYear(),
      weekStartMonday.getMonth(),
      weekStartMonday.getDate() - 7,
    ),
  );
  const nextWeekKey = weekParamFromDate(
    new Date(
      weekStartMonday.getFullYear(),
      weekStartMonday.getMonth(),
      weekStartMonday.getDate() + 7,
    ),
  );

  const [tasksRowOpen, setTasksRowOpen] = useState(true);
  const [timeBlocks, setTimeBlocks] =
    useState<WeekTimeBlock[]>(initialTimeBlocks);
  const descriptionSaveTimers = useRef(
    new Map<string, ReturnType<typeof setTimeout>>(),
  );

  useEffect(() => {
    setTimeBlocks(initialTimeBlocks);
  }, [initialTimeBlocks]);

  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [activeAnchor, setActiveAnchor] = useState<HTMLElement | null>(null);
  const editorPanelRef = useRef<HTMLDivElement>(null);
  const days = useMemo(() => weekDayDates(weekStartMonday), [weekStartMonday]);
  const tasksByDay = useMemo(() => groupTasksByDateKey(tasks), [tasks]);
  const todayKey = dateKeyFromDate(startOfDayLocal(new Date()));

  useEffect(() => {
    queryEditDismissedRef.current = false;
  }, [initialEditBlockId]);

  useEffect(() => {
    if (!initialEditBlockId || queryEditDismissedRef.current) return;
    const block = timeBlocks.find((item) => item.id === initialEditBlockId);
    if (!block) return;
    const dayIndex = days.findIndex(
      (date) => dateKeyFromDate(date) === block.dateKey,
    );
    if (dayIndex < 0) return;
    const frame = requestAnimationFrame(() => {
      if (queryEditDismissedRef.current) return;
      const el = document.querySelector(
        `[data-block-id="${initialEditBlockId}"]`,
      ) as HTMLDivElement | null;
      if (el) {
        setActiveBlockId(block.id);
        setActiveDayIndex(dayIndex);
        setActiveAnchor(el);
        el.scrollIntoView({ block: "center", inline: "center" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [initialEditBlockId, timeBlocks, days]);

  useEffect(() => {
    if (!initialFocusDayKey || initialEditBlockId) return;
    const inWeek = days.some(
      (date) => dateKeyFromDate(date) === initialFocusDayKey,
    );
    if (!inWeek) return;
    const frame = requestAnimationFrame(() => {
      const el = document.querySelector(
        `[data-week-day="${initialFocusDayKey}"]`,
      );
      el?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [initialFocusDayKey, initialEditBlockId, days]);

  const hourMarkers = Array.from({ length: HOUR_SLOTS + 1 }, (_, i) => START_HOUR + i);
  const title = formatWeekPageTitle(weekStartMonday);

  const createTimeBlock = useCallback(
    (
      dateKey: string,
      startMin: number,
      endMin: number,
      dayIndex: number,
    ) => {
      void (async () => {
        const payload: Omit<TimeBlockRecord, "id"> = {
          dateKey,
          startMin,
          endMin,
          description: "",
          isEvent: false,
          location: "",
          eventLink: "",
          color: "violet",
          status: "scheduled",
        };
        const id = await createTimeBlockAction(payload);
        setTimeBlocks((prev) => [...prev, { id, ...payload }]);
        setActiveBlockId(id);
        setActiveDayIndex(dayIndex);
      })();
    },
    [],
  );

  const resizeTimeBlock = useCallback(
    (id: string, startMin: number, endMin: number) => {
      setTimeBlocks((prev) => {
        const next = prev.map((block) =>
          block.id === id ? { ...block, startMin, endMin } : block,
        );
        const block = next.find((item) => item.id === id);
        if (block) void updateTimeBlockAction(id, block);
        return next;
      });
    },
    [],
  );

  const updateTimeBlock = useCallback(
    (
      id: string,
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
    ) => {
      setTimeBlocks((prev) => {
        const next = prev.map((block) =>
          block.id === id ? { ...block, ...patch } : block,
        );
        const block = next.find((item) => item.id === id);
        if (!block) return next;
        const descriptionOnly =
          Object.keys(patch).length === 1 && "description" in patch;
        if (descriptionOnly) {
          scheduleDescriptionSave(descriptionSaveTimers.current, id, block);
        } else {
          void updateTimeBlockAction(id, block);
        }
        return next;
      });
    },
    [],
  );

  const deleteTimeBlock = useCallback((id: string) => {
    void deleteTimeBlockAction(id);
    setTimeBlocks((prev) => prev.filter((block) => block.id !== id));
    setActiveBlockId((current) => (current === id ? null : current));
    setActiveAnchor(null);
  }, []);

  const activateTimeBlock = useCallback(
    (id: string, el: HTMLDivElement, dayIndex: number) => {
      setActiveBlockId(id);
      setActiveDayIndex(dayIndex);
      setActiveAnchor(el);
    },
    [],
  );

  const deactivateTimeBlock = useCallback(() => {
    queryEditDismissedRef.current = true;
    clearBlockQueryParam();
    if (activeBlockId) {
      const timer = descriptionSaveTimers.current.get(activeBlockId);
      if (timer) {
        clearTimeout(timer);
        descriptionSaveTimers.current.delete(activeBlockId);
      }
      const block = timeBlocks.find((item) => item.id === activeBlockId);
      if (block) void updateTimeBlockAction(activeBlockId, block);
    }
    setActiveBlockId(null);
    setActiveAnchor(null);
  }, [activeBlockId, timeBlocks, clearBlockQueryParam]);

  const moveTimeBlock = useCallback(
    (
      id: string,
      dateKey: string,
      startMin: number,
      endMin: number,
      dayIndex: number,
    ) => {
      setTimeBlocks((prev) => {
        const next = prev.map((block) =>
          block.id === id
            ? { ...block, dateKey, startMin, endMin }
            : block,
        );
        const block = next.find((item) => item.id === id);
        if (block) void updateTimeBlockAction(id, block);
        return next;
      });
      setActiveBlockId(null);
      setActiveAnchor(null);
    },
    [],
  );

  const activeBlock = useMemo(
    () => timeBlocks.find((block) => block.id === activeBlockId) ?? null,
    [activeBlockId, timeBlocks],
  );

  useEffect(() => {
    if (!activeBlockId) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (editorPanelRef.current?.contains(target)) return;
      if (
        (target as HTMLElement).closest?.(`[data-block-id="${activeBlockId}"]`)
      ) {
        return;
      }
      queryEditDismissedRef.current = true;
      clearBlockQueryParam();
      setActiveBlockId(null);
      setActiveAnchor(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [activeBlockId, clearBlockQueryParam]);

  const blocksByDay = useMemo(() => {
    const map = new Map<string, WeekTimeBlock[]>();
    for (const block of timeBlocks) {
      const list = map.get(block.dateKey);
      if (list) list.push(block);
      else map.set(block.dateKey, [block]);
    }
    return map;
  }, [timeBlocks]);

  return (
    <div className="min-w-0">
      {activeBlock ? (
        <WeekTimeBlockEditorPanel
          block={activeBlock}
          anchorEl={activeAnchor}
          openOnLeft={activeDayIndex === 6}
          panelRef={editorPanelRef}
          onUpdate={(patch) => updateTimeBlock(activeBlock.id, patch)}
          onDelete={() => deleteTimeBlock(activeBlock.id)}
          onDone={deactivateTimeBlock}
        />
      ) : null}
      <div className="relative flex items-center justify-center py-1">
        <Link
          href={`/week?week=${prevWeekKey}`}
          className="absolute left-0 rounded-md px-2 py-1 text-sm text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
          aria-label="Previous week"
        >
          ←
        </Link>
        <header className="text-center">
          <p className="text-2xl font-bold uppercase tracking-tight text-foreground md:text-3xl">
            {title.line1}
          </p>
          <p className="text-sm font-semibold tracking-wide text-zinc-500">
            {title.line2}
          </p>
        </header>
        <Link
          href={`/week?week=${nextWeekKey}`}
          className="absolute right-0 rounded-md px-2 py-1 text-sm text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
          aria-label="Next week"
        >
          →
        </Link>
      </div>

      <div
        data-week-scroll
        className={WEEK_SCROLL_CLASS}
        style={
          {
            "--week-day-col":
              "calc((100vw - 2rem - 3.25rem) / 2)",
          } as CSSProperties
        }
      >
        <div className={WEEK_INNER_CLASS}>
          <div
            className={`${WEEK_GRID_CLASS} border-b border-black/10 dark:border-white/10`}
          >
            <div className={`pb-2 ${WEEK_TIME_COLUMN_CLASS}`} />
            {days.map((date, index) => {
              const dateKey = dateKeyFromDate(date);
              const isToday = dateKey === todayKey;
              return (
                <div
                  key={dateKey}
                  data-week-day={dateKey}
                  className={`border-l border-black/10 px-2 pb-2 text-center dark:border-white/10 ${WEEK_DAY_COLUMN_CLASS} ${
                    isToday ? "bg-black/[0.03] dark:bg-white/[0.04]" : ""
                  }`}
                >
                  <span className="block text-xs font-medium text-zinc-500">
                    {WEEKDAY_LABELS[index]}
                  </span>
                  <span
                    className={`text-sm tabular-nums ${
                      isToday ? "font-semibold text-foreground" : "text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {date.getDate()}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            id="week-tasks-row"
            className={`${WEEK_GRID_CLASS} items-stretch`}
          >
            <button
              type="button"
              onClick={() => setTasksRowOpen((open) => !open)}
              aria-expanded={tasksRowOpen}
              aria-controls="week-tasks-row"
              className={`flex w-full flex-col items-center gap-1.5 px-2 py-2 text-center text-xs font-bold uppercase tracking-wide text-foreground hover:bg-black/5 dark:hover:bg-white/10 ${WEEK_TIME_COLUMN_CLASS} ${
                tasksRowOpen ? "min-h-14" : "min-h-9"
              }`}
            >
              tasks
              <span
                aria-hidden
                className={`relative inline-flex h-4 w-7 shrink-0 rounded-full border transition-colors ${
                  tasksRowOpen
                    ? "border-green-600 bg-green-500/25 dark:border-green-500 dark:bg-green-500/30"
                    : "border-black/20 bg-black/5 dark:border-white/25 dark:bg-white/10"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-2.5 rounded-full transition-transform ${
                    tasksRowOpen
                      ? "translate-x-3.5 bg-green-600 dark:bg-green-400"
                      : "translate-x-0.5 bg-foreground"
                  }`}
                />
              </span>
            </button>
            {tasksRowOpen ? (
              days.map((date) => {
                const dateKey = dateKeyFromDate(date);
                const dayTasks = tasksByDay.get(dateKey) ?? [];
                const allDay = dayTasks.filter((task) =>
                  isDateOnlySchedule(new Date(task.scheduledAtIso)),
                );
                const isToday = dateKey === todayKey;
                return (
                  <div
                    key={`allday-${dateKey}`}
                    className={`flex min-h-14 flex-col gap-1 border-b border-l border-black/10 px-1.5 py-2 dark:border-white/10 ${WEEK_DAY_COLUMN_CLASS} ${
                      isToday ? "bg-black/[0.03] dark:bg-white/[0.04]" : ""
                    }`}
                  >
                    {allDay.map((task) => (
                      <TaskChip key={task.id} task={task} wrap />
                    ))}
                  </div>
                );
              })
            ) : (
              days.map((date) => {
                const dateKey = dateKeyFromDate(date);
                const dayTasks = tasksByDay.get(dateKey) ?? [];
                const scheduledCount = dayTasks.filter((task) =>
                  isDateOnlySchedule(new Date(task.scheduledAtIso)),
                ).length;
                const isToday = dateKey === todayKey;
                return (
                  <div
                    key={`allday-collapsed-${dateKey}`}
                    className={`flex min-h-9 items-center justify-center border-b border-l border-black/10 px-1 py-1.5 dark:border-white/10 ${WEEK_DAY_COLUMN_CLASS} ${
                      isToday ? "bg-black/[0.03] dark:bg-white/[0.04]" : ""
                    }`}
                  >
                    {scheduledCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => setTasksRowOpen(true)}
                        className="rounded-full border border-black/15 bg-white px-2.5 py-1 text-[10px] font-medium text-foreground hover:bg-black/5 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-white/10"
                      >
                        {scheduledCount}{" "}
                        {scheduledCount === 1 ? "task" : "tasks"} scheduled
                      </button>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>

          <div className={WEEK_GRID_CLASS}>
            <div
              className={`relative overflow-hidden border-r border-black/10 dark:border-white/10 ${WEEK_TIME_COLUMN_CLASS}`}
              style={{ height: TIMELINE_HEIGHT_PX }}
            >
              {timelineGridLines("time")}
              {hourMarkers.map((hour, index) => {
                const isLast = index === hourMarkers.length - 1;
                return (
                  <div
                    key={hour}
                    className={`absolute right-2 z-[1] text-[10px] tabular-nums text-zinc-400 ${
                      isLast ? "-translate-y-full" : "-translate-y-1/2"
                    }`}
                    style={{
                      top: isLast
                        ? TIMELINE_HEIGHT_PX
                        : index * HOUR_HEIGHT_PX + HOUR_HEIGHT_PX / 2,
                    }}
                  >
                    {formatHourLabel(hour)}
                  </div>
                );
              })}
            </div>

            {days.map((date, dayIndex) => {
              const dateKey = dateKeyFromDate(date);
              const dayTasks = tasksByDay.get(dateKey) ?? [];
              const timed = dayTasks.filter(
                (task) => !isDateOnlySchedule(new Date(task.scheduledAtIso)),
              );
              const isToday = dateKey === todayKey;

              return (
                <WeekDayTimeline
                  key={`timeline-${dateKey}`}
                  columnClassName={WEEK_DAY_COLUMN_CLASS}
                  dateKey={dateKey}
                  dayIndex={dayIndex}
                  blocks={blocksByDay.get(dateKey) ?? []}
                  isToday={isToday}
                  timedTasks={timed}
                  activeBlockId={activeBlockId}
                  onCreateBlock={createTimeBlock}
                  onResizeBlock={resizeTimeBlock}
                  onMoveBlock={moveTimeBlock}
                  onActivateBlock={activateTimeBlock}
                  onAnchorBlock={setActiveAnchor}
                  renderTaskChip={(task) => <TaskChip task={task} />}
                  renderCurrentTimeLine={() => <CurrentTimeLine />}
                  renderGridLines={() => timelineGridLines("day")}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}