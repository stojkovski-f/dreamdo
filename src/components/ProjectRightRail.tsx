"use client";

import { ProjectUpdates, type ProjectUpdateItem } from "@/components/ProjectUpdates";
import { useState } from "react";

export function ProjectRightRail({
  projectId,
  updates,
  milestones,
}: {
  projectId: string;
  updates: ProjectUpdateItem[];
  milestones: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);

  const panelHeader = (
    <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
      <span className="text-sm font-medium text-zinc-500">Project updates</span>
      <button
        type="button"
        aria-label="Hide project updates"
        onClick={() => setOpen(false)}
        className="rounded-md px-2 py-1 text-xs text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
      >
        Hide →
      </button>
    </div>
  );

  const updatesBody = (
    <ProjectUpdates
      projectId={projectId}
      updates={updates}
      variant="panel"
    />
  );

  const showTab = (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="rounded-l-md rounded-r-none border border-r-0 border-black/10 bg-white px-2 py-3 text-xs font-medium tracking-wide text-zinc-600 shadow-sm [writing-mode:vertical-lr] dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 max-[1604px]:fixed max-[1604px]:right-0 max-[1604px]:top-1/2 max-[1604px]:z-30 max-[1604px]:-translate-y-1/2 min-[1605px]:sticky min-[1605px]:top-8 min-[1605px]:shrink-0 min-[1605px]:translate-y-0 min-[1605px]:-mr-8"
    >
      Project updates
    </button>
  );

  return (
    <>
      <div className="flex w-full min-w-0 max-[1269px]:contents flex-col min-[1270px]:flex-1 min-[1605px]:flex-row min-[1605px]:items-stretch min-[1605px]:gap-6">
        <div className="relative hidden w-full min-w-0 min-[1270px]:block min-[1605px]:flex-1">
          {milestones}
        </div>

        {/* md–1604px: floating project updates (incl. &lt;1270 when milestones are in main column) */}
        <div className="pointer-events-none hidden max-[1604px]:md:contents">
          {!open ? (
            <div className="pointer-events-auto">{showTab}</div>
          ) : null}
          <div
            className={`max-[1604px]:pointer-events-auto max-[1604px]:fixed max-[1604px]:right-0 max-[1604px]:top-24 max-[1604px]:z-10 max-[1604px]:w-full max-[1604px]:max-w-md max-[1604px]:max-h-[calc(100vh-6rem)] max-[1604px]:overflow-y-auto max-[1604px]:border-l max-[1604px]:border-black/10 max-[1604px]:bg-white max-[1604px]:pl-6 max-[1604px]:pr-2 max-[1604px]:pb-4 max-[1604px]:shadow-xl max-[1604px]:transition-[opacity,transform] max-[1604px]:duration-300 max-[1604px]:ease-out max-[1604px]:dark:border-white/10 max-[1604px]:dark:bg-zinc-950 ${
              open
                ? "max-[1604px]:translate-x-0 max-[1604px]:opacity-100"
                : "max-[1604px]:pointer-events-none max-[1604px]:translate-x-2 max-[1604px]:opacity-0"
            }`}
          >
            <div className="max-[1604px]:pt-1">{panelHeader}</div>
            {updatesBody}
          </div>
        </div>

        {/* ≥1605px: third column */}
        <div
          className={`relative hidden min-[1605px]:flex self-stretch ${
            open ? "min-w-0 flex-1" : "ml-auto shrink-0"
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
              <div className="shrink-0">{panelHeader}</div>
              <div className="min-h-0 flex-1 overflow-y-auto">{updatesBody}</div>
            </div>
          </div>
          {!open ? showTab : null}
        </div>
      </div>

      {/* Mobile: stacked under milestones (sibling of flex row, only &lt;md) */}
      <div className="w-full border-t border-black/10 pt-6 dark:border-white/10 md:hidden">
        {open ? (
          <div className="flex min-w-0 flex-col">
            {panelHeader}
            <div className="min-h-0">{updatesBody}</div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-xs font-medium text-zinc-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
          >
            Show project updates
          </button>
        )}
      </div>
    </>
  );
}