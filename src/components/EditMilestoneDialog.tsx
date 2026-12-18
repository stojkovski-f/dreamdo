"use client";

import { updateMilestone } from "@/app/projects/actions";
import { MilestoneFeelingSelectOptions } from "@/components/MilestoneFeelingSelectOptions";
import type { MilestoneFeelingOption } from "@/lib/feeling-options";
import type { IdentityStatementOption } from "@/lib/identity-options";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

export type MilestoneEditValues = {
  id: string;
  title: string;
  description: string | null;
  isAchievement: boolean;
  feelingValue: string;
  identityStatementId: string | null;
};

export function EditMilestoneDialog({
  milestone,
  feelings,
  identityStatements,
  open,
  onClose,
}: {
  milestone: MilestoneEditValues;
  feelings: MilestoneFeelingOption[];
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
            defaultValue={milestone.feelingValue}
            className={fieldClass}
          >
            <option value="">—</option>
            <MilestoneFeelingSelectOptions feelings={feelings} />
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