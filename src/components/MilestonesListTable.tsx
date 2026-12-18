"use client";

import { updateMilestone } from "@/app/projects/actions";
import {
  MilestoneFlagIcon,
  MilestoneStarIcon,
} from "@/components/MilestoneIcons";
import type { FeelingOption } from "@/lib/feeling-options";
import type { IdentityStatementOption } from "@/lib/identity-options";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

function EditIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path
        d="M4 16h2.5l8.6-8.6a1.1 1.1 0 0 0 0-1.55l-1.45-1.45a1.1 1.1 0 0 0-1.55 0L4 12.9V16Z"
        strokeLinejoin="round"
      />
      <path d="m11.5 5.5 2.5 2.5" strokeLinecap="round" />
    </svg>
  );
}

export type MilestoneListRow = {
  id: string;
  title: string;
  description: string | null;
  isAchievement: boolean;
  feelingId: string | null;
  feelingEmoji: string | null;
  feelingName: string | null;
  identityStatementId: string | null;
  projectId: string;
  projectName: string;
};

function EditMilestoneDialog({
  milestone,
  feelings,
  identityStatements,
  open,
  onClose,
}: {
  milestone: MilestoneListRow;
  feelings: FeelingOption[];
  identityStatements: IdentityStatementOption[];
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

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
            await updateMilestone(milestone.id, formData);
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
        <h2 className="text-base font-semibold tracking-tight">Edit milestone</h2>
        <label className="text-sm">
          Title
          <input
            name="title"
            required
            defaultValue={milestone.title}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          Description
          <textarea
            name="description"
            rows={3}
            defaultValue={milestone.description ?? ""}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          How it made you feel?
          <select
            name="feelingId"
            defaultValue={milestone.feelingId ?? ""}
            className={fieldClass}
          >
            <option value="">—</option>
            {feelings.map((feeling) => (
              <option key={feeling.id} value={feeling.id}>
                {feeling.emoji} {feeling.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Identity alignment
          <select
            name="identityStatementId"
            defaultValue={milestone.identityStatementId ?? ""}
            className={fieldClass}
          >
            <option value="">—</option>
            {identityStatements.map((statement) => (
              <option key={statement.id} value={statement.id}>
                {statement.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            name="isAchievement"
            type="checkbox"
            defaultChecked={milestone.isAchievement}
            className="size-4"
          />
          Achievement
        </label>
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

export function MilestonesListTable({
  milestones,
  feelings,
  identityStatements,
}: {
  milestones: MilestoneListRow[];
  feelings: FeelingOption[];
  identityStatements: IdentityStatementOption[];
}) {
  const [editing, setEditing] = useState<MilestoneListRow | null>(null);

  return (
    <>
      <ul className="mt-4 min-w-0">
        {milestones.map((milestone) => (
          <li
            key={milestone.id}
            className="grid grid-cols-[2rem_2rem_minmax(0,1fr)] items-start gap-x-3 border-b border-black/10 py-3 text-sm md:grid-cols-[2rem_2rem_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,0.85fr)] md:gap-x-4 dark:border-white/10"
          >
            <span className="flex justify-center pt-0.5">
              {milestone.isAchievement ? (
                <MilestoneStarIcon className="size-7 text-amber-500" />
              ) : (
                <MilestoneFlagIcon className="text-xl" />
              )}
            </span>
            <span
              className="flex justify-center pt-0.5 text-lg leading-none"
              title={
                milestone.feelingName
                  ? `makes me feel ${milestone.feelingName.toLowerCase()}`
                  : undefined
              }
              aria-hidden={!milestone.feelingEmoji}
            >
              {milestone.feelingEmoji}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex min-w-0 items-start gap-2">
                <p className="min-w-0 font-medium text-foreground">
                  {milestone.title}
                </p>
                <button
                  type="button"
                  onClick={() => setEditing(milestone)}
                  aria-label={`Edit ${milestone.title}`}
                  className="shrink-0 rounded-md p-1 text-zinc-500 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
                >
                  <EditIcon className="size-4" />
                </button>
              </div>
              <Link
                href={`/projects/${milestone.projectId}`}
                prefetch={false}
                className="min-w-0 truncate text-xs text-zinc-500 hover:text-foreground hover:underline md:hidden"
              >
                {milestone.projectName}
              </Link>
            </div>
            <p className="hidden min-w-0 whitespace-pre-wrap text-zinc-500 md:block">
              {milestone.description ?? ""}
            </p>
            <Link
              href={`/projects/${milestone.projectId}`}
              prefetch={false}
              className="hidden min-w-0 text-zinc-500 hover:text-foreground hover:underline md:block"
            >
              {milestone.projectName}
            </Link>
          </li>
        ))}
      </ul>
      {editing ? (
        <EditMilestoneDialog
          milestone={editing}
          feelings={feelings}
          identityStatements={identityStatements}
          open
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  );
}