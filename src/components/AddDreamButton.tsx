"use client";

import { createDream } from "@/app/dreams/actions";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

function AddDreamDialog({
  open,
  onClose,
}: {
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
            await createDream(formData);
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
        <h2 className="text-base font-semibold tracking-tight">New dream</h2>
        <p className="text-sm text-zinc-500">
          Tip: write dreams as if they have already happened.
        </p>
        <label className="text-sm">
          Your dream
          <textarea
            name="description"
            required
            rows={6}
            className={`${fieldClass} resize-y`}
            placeholder="I am living in …"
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

export function AddDreamButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="shrink-0 text-sm text-zinc-500 hover:text-foreground"
      >
        add new dream
      </button>
      <AddDreamDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}