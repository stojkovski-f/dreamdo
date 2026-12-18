"use client";

import {
  createProjectUpdate,
  deleteProjectUpdate,
} from "@/app/projects/actions";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

function TrashIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="size-4"
    >
      <path
        d="M4.5 6.5h11M8 6.5V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M7 6.5v9a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8.25 9v5M10 9v5M11.75 9v5" strokeLinecap="round" />
    </svg>
  );
}

export type ProjectUpdateItem = {
  id: string;
  comment: string;
  date: string;
};

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

export function ProjectUpdates({
  projectId,
  updates,
  variant = "standalone",
}: {
  projectId: string;
  updates: ProjectUpdateItem[];
  variant?: "standalone" | "panel";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const shellClass =
    variant === "panel"
      ? "min-w-0"
      : "min-w-0 border-l border-black/10 pl-8 dark:border-white/10";

  return (
    <aside className={shellClass}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="rounded-md border border-black/15 px-3 py-2 text-sm dark:border-white/15"
      >
        new project update
      </button>
      {open ? (
        <form
          action={async (formData) => {
            await createProjectUpdate(projectId, formData);
            setOpen(false);
          }}
          className="mt-4"
        >
          <label className="block text-sm">
            comment
            <textarea name="comment" required rows={4} className={fieldClass} />
          </label>
          <button
            type="submit"
            className="mt-3 rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background"
          >
            save
          </button>
        </form>
      ) : null}
      <ul className="mt-2">
        {updates.map((update) => (
          <li
            key={update.id}
            className="flex gap-2 border-b border-black/10 py-4 dark:border-white/10"
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs text-zinc-500">{update.date}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{update.comment}</p>
            </div>
            <button
              type="button"
              disabled={pending}
              aria-label="Delete update"
              onClick={() => {
                startTransition(async () => {
                  await deleteProjectUpdate(update.id);
                  router.refresh();
                });
              }}
              className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-black/5 hover:text-red-600 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-red-500"
            >
              <TrashIcon />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
