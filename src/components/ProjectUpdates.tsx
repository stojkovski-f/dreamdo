"use client";

import { createProjectUpdate } from "@/app/projects/actions";
import { useState } from "react";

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
            className="border-b border-black/10 py-4 dark:border-white/10"
          >
            <p className="text-xs text-zinc-500">{update.date}</p>
            <p className="mt-1 whitespace-pre-wrap text-sm">{update.comment}</p>
          </li>
        ))}
      </ul>
    </aside>
  );
}
