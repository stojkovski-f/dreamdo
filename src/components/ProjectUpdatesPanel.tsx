"use client";

import { useState } from "react";

/** Standalone updates column (e.g. project edit). Project view uses {@link ProjectRightRail}. */
export function ProjectUpdatesPanel({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div
      className={`relative flex self-stretch ${
        open ? "min-w-0 flex-1" : "ml-auto shrink-0 self-start"
      }`}
    >
      <div
        className={`flex min-h-0 min-w-0 flex-col overflow-hidden transition-[flex,max-width,opacity] duration-300 ease-out ${
          open
            ? "max-w-none flex-1 opacity-100"
            : "pointer-events-none max-w-0 flex-none opacity-0"
        }`}
      >
        <div className="sticky top-8 flex max-h-[calc(100vh-6rem)] w-full min-w-0 flex-col border-l border-black/10 pl-6 dark:border-white/10">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-zinc-500">
              Project updates
            </span>
            <button
              type="button"
              aria-label="Hide project updates"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-1 text-xs text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
            >
              Hide →
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </div>
      </div>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="sticky top-8 -mr-8 shrink-0 rounded-l-md rounded-r-none border border-r-0 border-black/10 bg-white px-2 py-3 text-xs font-medium tracking-wide text-zinc-600 [writing-mode:vertical-lr] dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
        >
          Project updates
        </button>
      ) : null}
    </div>
  );
}