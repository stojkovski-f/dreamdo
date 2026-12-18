"use client";

import {
  createIdentityStatement,
  updateIdentityStatement,
} from "@/app/identity/actions";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

export type IdentityStatementRow = {
  id: string;
  iam: string;
  because: string | null;
  when: string | null;
  milestoneUseCount: number;
};

export function IdentityStatementFormDialog({
  open,
  onClose,
  statement = null,
}: {
  open: boolean;
  onClose: () => void;
  statement?: IdentityStatementRow | null;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isEdit = statement !== null;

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
        key={statement?.id ?? "new"}
        className="relative flex flex-col gap-4 p-5"
        action={(formData) => {
          startTransition(async () => {
            if (isEdit && statement) {
              await updateIdentityStatement(statement.id, formData);
            } else {
              await createIdentityStatement(formData);
            }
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
        <h2 className="text-base font-semibold tracking-tight">
          {isEdit ? "Edit identity statement" : "New identity statement"}
        </h2>
        <p className="text-sm text-zinc-500">
          I am … (optional because, optional when)
        </p>
        <label className="text-sm">
          I am
          <input
            name="iam"
            required
            defaultValue={statement?.iam ?? ""}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          because
          <input
            name="because"
            defaultValue={statement?.because ?? ""}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          when
          <input
            name="when"
            defaultValue={statement?.when ?? ""}
            className={fieldClass}
          />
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