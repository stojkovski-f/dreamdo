"use client";

import {
  addTaskCount,
  createTaskQuick,
  clearTaskScheduledAt,
  deleteTask,
  reduceTaskCount,
  setTaskChecked,
  setTaskAsNextStep,
  setTaskScheduledToday,
  updateTaskName,
  updateTaskRepeatingSchedule,
  updateTaskScheduledAt,
} from "@/app/projects/actions";
import {
  RepeatingSchedulePopover,
  type RepeatingScheduleSavePayload,
} from "@/components/RepeatingSchedulePopover";
import { describeTaskScheduledAt } from "@/lib/task-scheduled-label";
import {
  EMPTY_REPEAT_PATTERN,
  encodeRepeatingMonthWeeks,
  isRepeatingPattern,
} from "@/lib/task-repeating";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";

export type ProjectTaskItem = {
  id: string;
  name: string;
  done: boolean;
  count: number;
  checked: number;
  scheduledAt: string | null;
  projectId: string | null;
  repeating: string;
  repeatingMonthly: boolean;
  repeatingMonthWeeks: string;
};

type TaskChange =
  | { id: string; checked: number; done: boolean }
  | { id: string; count: number; checked: number; done: boolean }
  | { id: string; name: string }
  | { id: string; scheduledAt: string | null }
  | {
      id: string;
      repeating: string;
      repeatingMonthly: boolean;
      repeatingMonthWeeks: string;
    }
  | { id: string; remove: true };

function taskShowsRepeatingUi(
  task: ProjectTaskItem,
  repeatUiIds: Set<string>,
) {
  return (
    isRepeatingPattern(task.repeating) ||
    task.repeatingMonthly ||
    repeatUiIds.has(task.id)
  );
}

function TaskRepeatingClock({
  task,
  open,
  onOpenChange,
  onSave,
}: {
  task: ProjectTaskItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: RepeatingScheduleSavePayload) => void;
}) {
  const anchorRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="relative shrink-0">
      <button
        ref={anchorRef}
        type="button"
        aria-label="Repeating schedule"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className="flex size-5 items-center justify-center rounded text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
      >
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="size-3.5"
        >
          <circle cx="10" cy="10" r="7.25" />
          <path d="M10 5.5v4.5l3 1.5" strokeLinecap="round" />
        </svg>
      </button>
      <RepeatingSchedulePopover
        anchorRef={anchorRef}
        repeating={task.repeating}
        repeatingMonthly={task.repeatingMonthly}
        repeatingMonthWeeks={task.repeatingMonthWeeks}
        open={open}
        onOpenChange={onOpenChange}
        onSave={onSave}
      />
    </div>
  );
}

function toDateInputValue(iso: string) {
  const date = new Date(iso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateInputToIso(dateValue: string) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day).toISOString();
}

function TaskScheduledLabel({
  scheduledAt,
  onChange,
}: {
  scheduledAt: string;
  onChange: (dateValue: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const label = describeTaskScheduledAt(new Date(scheduledAt));
  const dateValue = toDateInputValue(scheduledAt);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    inputRef.current?.showPicker?.();
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="text-xs tabular-nums text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {label}
      </button>
      {open ? (
        <div className="absolute right-0 z-20 mt-1 rounded-md border border-black/10 bg-white p-2 shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <input
            ref={inputRef}
            type="date"
            value={dateValue}
            onChange={(event) => {
              const next = event.target.value;
              if (!next) return;
              onChange(next);
              setOpen(false);
            }}
            className="rounded border border-black/15 bg-white px-2 py-1 text-sm dark:border-white/15 dark:bg-zinc-900"
          />
        </div>
      ) : null}
    </div>
  );
}

function TaskNameCell({
  task,
  editableNames,
  onSaveName,
  onScheduledChange,
  focusEdit,
  onFocusEditDone,
}: {
  task: ProjectTaskItem;
  editableNames: boolean;
  onSaveName: (name: string) => void;
  onScheduledChange?: (dateValue: string) => void;
  focusEdit?: boolean;
  onFocusEditDone?: () => void;
}) {
  const doneClass = task.done ? "text-zinc-400 line-through" : "";

  return (
    <div className="flex min-w-0 flex-1 items-baseline gap-2">
      {editableNames ? (
        <EditableTaskName
          task={task}
          onSave={onSaveName}
          focusEdit={focusEdit}
          onFocusEditDone={onFocusEditDone}
        />
      ) : (
        <span className={`min-w-0 flex-1 text-sm ${doneClass}`}>{task.name}</span>
      )}
      {task.scheduledAt && onScheduledChange ? (
        <TaskScheduledLabel
          scheduledAt={task.scheduledAt}
          onChange={onScheduledChange}
        />
      ) : task.scheduledAt ? (
        <span className="shrink-0 text-xs tabular-nums text-zinc-400">
          {describeTaskScheduledAt(new Date(task.scheduledAt))}
        </span>
      ) : null}
    </div>
  );
}

function EditableTaskName({
  task,
  onSave,
  focusEdit = false,
  onFocusEditDone,
}: {
  task: ProjectTaskItem;
  onSave: (name: string) => void;
  focusEdit?: boolean;
  onFocusEditDone?: () => void;
}) {
  const [editing, setEditing] = useState(focusEdit);
  const [draft, setDraft] = useState(task.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editing) setDraft(task.name);
  }, [task.name, editing]);

  useEffect(() => {
    if (focusEdit) setEditing(true);
  }, [focusEdit]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const doneClass = task.done ? "text-zinc-400 line-through" : "";

  function finishEditing() {
    setEditing(false);
    onFocusEditDone?.();
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className={`min-w-0 flex-1 text-left text-sm ${doneClass}`}
      >
        {task.name}
      </button>
    );
  }

  return (
    <input
      ref={inputRef}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        finishEditing();
        const trimmed = draft.trim();
        if (!trimmed || trimmed === task.name) {
          setDraft(task.name);
          return;
        }
        onSave(trimmed);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.currentTarget.blur();
        }
        if (event.key === "Escape") {
          setDraft(task.name);
          finishEditing();
        }
      }}
      className={`min-w-0 flex-1 rounded-md border border-black/15 bg-white px-2 py-1 text-sm outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900 ${doneClass}`}
    />
  );
}

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

function TaskMenu({
  projectId,
  onDelete,
  onAddCount,
  onReduceCount,
  onAddDate,
  onRemoveDate,
  canReduce,
  showAddDate,
  showRemoveDate,
  showRemoveRepeat,
  onRepeating,
  onRemoveRepeat,
  isNextStep,
  onSetNextStep,
}: {
  projectId: string | null;
  isNextStep: boolean;
  onSetNextStep?: () => void;
  onDelete: () => void;
  onAddCount: () => void;
  onReduceCount: () => void;
  onAddDate: () => void;
  onRemoveDate: () => void;
  onRepeating: () => void;
  onRemoveRepeat: () => void;
  canReduce: boolean;
  showAddDate: boolean;
  showRemoveDate: boolean;
  showRemoveRepeat: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const onThisProjectPage = Boolean(
    projectId &&
      (pathname === `/projects/${projectId}` ||
        pathname === `/projects/${projectId}/edit`),
  );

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
        aria-label="task options"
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
          className="absolute right-0 z-10 mt-1 min-w-36 rounded-md border border-black/10 bg-white py-1 shadow-sm dark:border-white/10 dark:bg-zinc-900"
        >
          {projectId && !onThisProjectPage ? (
            <Link
              href={`/projects/${projectId}`}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              view project
            </Link>
          ) : null}
          {projectId && !isNextStep && onSetNextStep ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSetNextStep();
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              mark as next
            </button>
          ) : null}
          {showRemoveRepeat ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onRemoveRepeat();
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              remove repeat
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onRepeating();
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              repeating
            </button>
          )}
          {showAddDate ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onAddDate();
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              add date
            </button>
          ) : null}
          {showRemoveDate ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onRemoveDate();
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              remove date
            </button>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onAddCount();
            }}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
          >
            add count
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!canReduce}
            onClick={() => {
              setOpen(false);
              onReduceCount();
            }}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 disabled:text-zinc-300 dark:hover:bg-white/10 dark:disabled:text-zinc-600"
          >
            reduce count
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-500 dark:hover:bg-red-950/40"
          >
            delete
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function TaskRows({
  tasks,
  editableNames = false,
  nextTaskId = null,
  focusTaskId = null,
  onFocusTaskEditDone,
  embedInList = false,
}: {
  tasks: ProjectTaskItem[];
  editableNames?: boolean;
  nextTaskId?: string | null;
  focusTaskId?: string | null;
  onFocusTaskEditDone?: () => void;
  /** Render only `<li>` rows (no wrapping `<ul>`). */
  embedInList?: boolean;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [repeatUiIds, setRepeatUiIds] = useState<Set<string>>(() => new Set());
  const [repeatOpenId, setRepeatOpenId] = useState<string | null>(null);
  const [optimisticTasks, setOptimisticTasks] = useOptimistic(
    tasks,
    (current: ProjectTaskItem[], next: TaskChange) => {
      if ("remove" in next) return current.filter((task) => task.id !== next.id);
      return current.map((task) =>
        task.id === next.id ? { ...task, ...next } : task,
      );
    },
  );
  const visible = [...optimisticTasks].sort(
    (a, b) => Number(a.done) - Number(b.done),
  );

  function checkAt(task: ProjectTaskItem, index: number) {
    const checked = index < task.checked ? index : index + 1;
    const done = checked >= task.count;
    startTransition(async () => {
      setOptimisticTasks({ id: task.id, checked, done });
      await setTaskChecked(task.id, checked);
      router.refresh();
    });
  }

  const rows = visible.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-3 border-b border-black/10 py-2 dark:border-white/10"
          >
            <span className="flex shrink-0 flex-wrap items-center gap-1.5">
              {Array.from({ length: task.count }, (_, index) => (
                <input
                  key={index}
                  type="checkbox"
                  checked={index < task.checked}
                  aria-label={`${task.name} ${index + 1} of ${task.count}`}
                  onChange={() => checkAt(task, index)}
                  className="size-4"
                />
              ))}
              {taskShowsRepeatingUi(task, repeatUiIds) ? (
                <TaskRepeatingClock
                  task={task}
                  open={repeatOpenId === task.id}
                  onOpenChange={(open) => setRepeatOpenId(open ? task.id : null)}
                  onSave={(payload) => {
                    const repeatingMonthWeeks = encodeRepeatingMonthWeeks(
                      payload.repeatingMonthWeeks,
                    );
                    if (!isRepeatingPattern(payload.pattern) && !payload.repeatingMonthly) {
                      setRepeatUiIds((current) => {
                        const next = new Set(current);
                        next.delete(task.id);
                        return next;
                      });
                    }
                    startTransition(async () => {
                      setOptimisticTasks({
                        id: task.id,
                        repeating: payload.pattern,
                        repeatingMonthly: payload.repeatingMonthly,
                        repeatingMonthWeeks,
                      });
                      await updateTaskRepeatingSchedule(task.id, {
                        pattern: payload.pattern,
                        repeatingMonthly: payload.repeatingMonthly,
                        repeatingMonthWeeks: payload.repeatingMonthWeeks,
                      });
                      router.refresh();
                    });
                  }}
                />
              ) : null}
            </span>
            <TaskNameCell
              task={task}
              editableNames={editableNames}
              focusEdit={focusTaskId !== null && task.id === focusTaskId}
              onFocusEditDone={
                focusTaskId !== null && task.id === focusTaskId
                  ? onFocusTaskEditDone
                  : undefined
              }
              onSaveName={(name) => {
                startTransition(() => {
                  setOptimisticTasks({ id: task.id, name });
                  return updateTaskName(task.id, name);
                });
              }}
              onScheduledChange={(dateValue) => {
                startTransition(() => {
                  setOptimisticTasks({
                    id: task.id,
                    scheduledAt: dateInputToIso(dateValue),
                  });
                  return updateTaskScheduledAt(task.id, dateValue);
                });
              }}
            />
            <TaskMenu
              projectId={task.projectId}
              isNextStep={nextTaskId !== null && task.id === nextTaskId}
              onSetNextStep={
                task.projectId
                  ? () => {
                      startTransition(async () => {
                        await setTaskAsNextStep(task.id);
                        router.refresh();
                      });
                    }
                  : undefined
              }
              showAddDate={!task.scheduledAt}
              showRemoveDate={Boolean(task.scheduledAt)}
              showRemoveRepeat={taskShowsRepeatingUi(task, repeatUiIds)}
              onRepeating={() => {
                setRepeatUiIds((current) => new Set(current).add(task.id));
                setRepeatOpenId(task.id);
              }}
              onRemoveRepeat={() => {
                setRepeatUiIds((current) => {
                  const next = new Set(current);
                  next.delete(task.id);
                  return next;
                });
                setRepeatOpenId((current) =>
                  current === task.id ? null : current,
                );
                startTransition(async () => {
                  setOptimisticTasks({
                    id: task.id,
                    repeating: EMPTY_REPEAT_PATTERN,
                    repeatingMonthly: false,
                    repeatingMonthWeeks: "0000",
                  });
                  await updateTaskRepeatingSchedule(task.id, {
                    pattern: EMPTY_REPEAT_PATTERN,
                    repeatingMonthly: false,
                    repeatingMonthWeeks: [false, false, false, false],
                  });
                  router.refresh();
                });
              }}
              onAddDate={() => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                startTransition(() => {
                  setOptimisticTasks({
                    id: task.id,
                    scheduledAt: today.toISOString(),
                  });
                  return setTaskScheduledToday(task.id);
                });
              }}
              onRemoveDate={() => {
                startTransition(() => {
                  setOptimisticTasks({
                    id: task.id,
                    scheduledAt: null,
                  });
                  return clearTaskScheduledAt(task.id);
                });
              }}
              onDelete={() => {
                startTransition(() => {
                  setOptimisticTasks({ id: task.id, remove: true });
                  return deleteTask(task.id);
                });
              }}
              onAddCount={() => {
                const count = task.count + 1;
                startTransition(() => {
                  setOptimisticTasks({
                    id: task.id,
                    count,
                    checked: task.checked,
                    done: task.checked >= count,
                  });
                  return addTaskCount(task.id);
                });
              }}
              canReduce={task.count > 1}
              onReduceCount={() => {
                if (task.count <= 1) return;
                const count = task.count - 1;
                const checked = Math.min(task.checked, count);
                startTransition(() => {
                  setOptimisticTasks({
                    id: task.id,
                    count,
                    checked,
                    done: checked >= count,
                  });
                  return reduceTaskCount(task.id);
                });
              }}
            />
          </li>
        ));

  if (embedInList) return <>{rows}</>;

  return <ul className="mt-2">{rows}</ul>;
}

export function TaskSection({
  projectId,
  tasks,
}: {
  projectId: string | null;
  tasks: ProjectTaskItem[];
}) {
  const [, startTransition] = useTransition();
  const [pending, setPending] = useState(false);

  return (
    <>
      <TaskRows tasks={tasks} editableNames />
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setPending(true);
          startTransition(async () => {
            try {
              await createTaskQuick(projectId);
            } finally {
              setPending(false);
            }
          });
        }}
        className="mt-2 text-sm text-zinc-500 hover:text-foreground disabled:opacity-50"
      >
         + Create New
      </button>
    </>
  );
}

export function ProjectTasks({
  projectId,
  tasks,
  nextTaskId = null,
  focusTaskId = null,
}: {
  projectId: string;
  tasks: ProjectTaskItem[];
  nextTaskId?: string | null;
  focusTaskId?: string | null;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [pending, setPending] = useState(false);

  return (
    <section className="min-w-0 flex-1">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Tasks</h2>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setPending(true);
            startTransition(async () => {
              try {
                await createTaskQuick(projectId);
                router.refresh();
              } finally {
                setPending(false);
              }
            });
          }}
          className="shrink-0 text-xs text-zinc-500 hover:text-foreground disabled:opacity-50"
        >
          + new task
        </button>
      </div>
      <TaskRows
        tasks={tasks}
        editableNames
        nextTaskId={nextTaskId}
        focusTaskId={focusTaskId}
      />
    </section>
  );
}
