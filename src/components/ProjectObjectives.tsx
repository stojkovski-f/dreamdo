"use client";

import {
  createObjective,
  deleteObjective,
  markObjectiveDone,
  markObjectiveNotDone,
  updateObjective,
} from "@/app/projects/actions";
import { FieldLabelTip } from "@/components/FieldLabelTip";
import { ObjectiveType } from "@/generated/prisma/enums";
import type { FeelingOption } from "@/lib/feeling-options";
import { formatObjectiveProgress } from "@/lib/objective-progress";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

function ObjectiveMenu({
  objective,
  onEdit,
  onMarkDone,
  onMarkNotDone,
  onDelete,
}: {
  objective: ProjectObjectiveItem;
  onEdit: () => void;
  onMarkDone: () => void;
  onMarkNotDone: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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
        aria-label={`Options for ${objective.title}`}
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
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
          >
            edit
          </button>
          {objective.done ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onMarkNotDone();
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              mark as not done
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onMarkDone();
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
            >
              mark as done
            </button>
          )}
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

export type ProjectObjectiveItem = {
  id: string;
  title: string;
  description: string | null;
  type: ObjectiveType;
  percent: number;
  count: number;
  total: number;
  done: boolean;
  createMilestoneWhenReached: boolean;
  feelingId: string | null;
  createdAt: string;
  updatedAt: string;
};

const inlineSelectClass =
  "rounded-md border border-black/15 bg-white px-2 py-1 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

function EditObjectiveDialog({
  objective,
  feelings,
  open,
  onClose,
}: {
  objective: ProjectObjectiveItem;
  feelings: FeelingOption[];
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [type, setType] = useState<ObjectiveType>(objective.type);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (open) setType(objective.type);
  }, [open, objective.type]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="relative w-full max-w-md rounded-lg border border-black/10 bg-white p-0 text-foreground shadow-lg backdrop:bg-black/30 dark:border-white/10 dark:bg-zinc-900"
    >
      <form
        className="relative flex flex-col gap-4 p-5"
        action={(formData) => {
          startTransition(async () => {
            await updateObjective(objective.id, formData);
            onClose();
            router.refresh();
          });
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-zinc-400 hover:text-foreground"
          aria-label="Close"
        >
          ×
        </button>
        <h2 className="text-base font-semibold tracking-tight">Edit objective</h2>
        <label className="text-sm">
          <span className="inline-flex items-center gap-1.5">
            Title
            <FieldLabelTip fieldName="title" entity="objective" />
          </span>
          <input
            name="title"
            required
            defaultValue={objective.title}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          <span className="inline-flex items-center gap-1.5">
            Description
            <FieldLabelTip fieldName="description" entity="objective" />
          </span>
          <textarea
            name="description"
            rows={3}
            defaultValue={objective.description ?? ""}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          Type
          <select
            name="type"
            value={type}
            onChange={(event) => setType(event.target.value as ObjectiveType)}
            className={fieldClass}
          >
            <option value={ObjectiveType.percent}>percent</option>
            <option value={ObjectiveType.number}>number</option>
            <option value={ObjectiveType.todo}>to-do</option>
          </select>
        </label>
        {type === ObjectiveType.percent ? (
          <label className="text-sm">
            Percent
            <input
              name="percent"
              type="number"
              min={0}
              max={100}
              defaultValue={objective.percent}
              className={fieldClass}
            />
          </label>
        ) : null}
        {type === ObjectiveType.number ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">
              Count
              <input
                name="count"
                type="number"
                min={0}
                defaultValue={objective.count}
                className={fieldClass}
              />
            </label>
            <label className="text-sm">
              Total
              <input
                name="total"
                type="number"
                min={0}
                defaultValue={objective.total}
                className={fieldClass}
              />
            </label>
          </div>
        ) : null}
        <label className="flex items-center gap-2 text-sm">
          <input
            name="done"
            type="checkbox"
            defaultChecked={objective.done}
            className="size-4"
          />
          Done
        </label>
        {type !== ObjectiveType.percent ? (
          <input type="hidden" name="percent" value={objective.percent} />
        ) : null}
        {type !== ObjectiveType.number ? (
          <>
            <input type="hidden" name="count" value={objective.count} />
            <input type="hidden" name="total" value={objective.total} />
          </>
        ) : null}
        <label className="flex items-center gap-2 text-sm">
          <input
            name="createMilestoneWhenReached"
            type="checkbox"
            defaultChecked={objective.createMilestoneWhenReached}
            className="size-4"
          />
          Create a milestone when objective is reached
        </label>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="text-foreground">This will make you feel</span>
          <select
            name="feelingId"
            defaultValue={objective.feelingId ?? ""}
            className={inlineSelectClass}
          >
            <option value="">—</option>
            {feelings.map((feeling) => (
              <option key={feeling.id} value={feeling.id}>
                {feeling.emoji} {feeling.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-zinc-400">
          Created {objective.createdAt} · Updated {objective.updatedAt}
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-black/15 px-3 py-2 text-sm dark:border-white/15"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function ProjectObjectives({
  projectId,
  objectives,
  feelings,
}: {
  projectId: string;
  objectives: ProjectObjectiveItem[];
  feelings: FeelingOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<ProjectObjectiveItem | null>(null);

  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Objectives</h2>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            startTransition(async () => {
              await createObjective(projectId);
              router.refresh();
            });
          }}
          className="shrink-0 text-xs text-zinc-500 hover:text-foreground disabled:opacity-50"
        >
          + new objective
        </button>
      </div>
      {objectives.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-500">No objectives yet.</p>
      ) : (
        <ul className="mt-2">
          {objectives.map((objective) => {
            const progressLabel = formatObjectiveProgress(objective);

            return (
              <li
                key={objective.id}
                className="flex items-center gap-3 border-b border-black/10 py-2 dark:border-white/10"
              >
                <span className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium text-foreground">
                  <span
                    className="shrink-0 text-base leading-none"
                    aria-hidden
                  >
                    🎯
                  </span>
                  <span
                    className={`min-w-0 ${
                      objective.done ? "text-zinc-400 line-through" : ""
                    }`}
                  >
                    {objective.title}
                  </span>
                </span>
                <span className="shrink-0 text-sm text-green-600 dark:text-green-500">
                  {progressLabel}
                </span>
                <ObjectiveMenu
                  objective={objective}
                  onEdit={() => setEditing(objective)}
                  onMarkDone={() => {
                    startTransition(async () => {
                      await markObjectiveDone(objective.id);
                      router.refresh();
                    });
                  }}
                  onMarkNotDone={() => {
                    startTransition(async () => {
                      await markObjectiveNotDone(objective.id);
                      router.refresh();
                    });
                  }}
                  onDelete={() => {
                    startTransition(async () => {
                      await deleteObjective(objective.id);
                      router.refresh();
                    });
                  }}
                />
              </li>
            );
          })}
        </ul>
      )}
      {editing ? (
        <EditObjectiveDialog
          objective={editing}
          feelings={feelings}
          open
          onClose={() => setEditing(null)}
        />
      ) : null}
    </section>
  );
}