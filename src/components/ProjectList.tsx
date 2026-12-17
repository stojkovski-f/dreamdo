"use client";

import Link from "next/link";
import { useState } from "react";

export type ProjectRow = {
  id: string;
  name: string;
  status: string;
  isPrio: boolean;
  targetDate: string | null;
  lastUpdated: string | null;
  updateTone: "today" | "recent" | "older" | null;
};

const updateToneClass = {
  today: "border-green-600 text-green-600 dark:border-green-500 dark:text-green-500",
  recent:
    "border-amber-400 text-amber-500 dark:border-amber-300 dark:text-amber-500",
  older: "border-red-600 text-red-600 dark:border-red-500 dark:text-red-500",
};

const projectRowGridClass =
  "grid grid-cols-1 items-center gap-x-6 md:grid-cols-[minmax(0,1fr)_10.5rem_8.5rem]";

function LastUpdatedBadge({
  project,
  variant,
}: {
  project: ProjectRow;
  variant: "mobile" | "desktop";
}) {
  if (
    project.status !== "active" ||
    !project.lastUpdated ||
    !project.updateTone
  ) {
    return null;
  }

  const toneClass = updateToneClass[project.updateTone];

  if (variant === "mobile") {
    return (
      <span
        className={`flex min-w-0 max-w-[40%] shrink flex-col items-end rounded-md border bg-transparent px-1.5 py-1 text-right md:hidden ${toneClass}`}
      >
        <span className="text-[9px] font-medium uppercase leading-none tracking-wide">
          updated
        </span>
        <span className="mt-0.5 w-full truncate text-[10px] leading-snug">
          {project.lastUpdated}
        </span>
      </span>
    );
  }

  return (
    <span
      className={`flex w-[10.5rem] flex-col items-end rounded-md border bg-transparent px-2 py-1 text-right ${toneClass}`}
    >
      <span className="text-[9px] font-medium uppercase leading-none tracking-wide">
        updated
      </span>
      <span className="mt-0.5 w-full truncate text-xs leading-snug">
        {project.lastUpdated}
      </span>
    </span>
  );
}

function DeadlineCell({
  targetDate,
  variant,
}: {
  targetDate: string | null;
  variant: "mobile" | "desktop";
}) {
  const value = targetDate ?? "—";
  const shell =
    "flex flex-col items-end rounded-md border border-black/15 bg-transparent text-right dark:border-white/15";
  const label = (
    <span className="text-[9px] font-medium uppercase leading-none tracking-wide text-zinc-500 dark:text-zinc-400">
      deadline
    </span>
  );

  if (variant === "mobile") {
    return (
      <span className={`${shell} shrink-0 px-1.5 py-1 md:hidden`}>
        {label}
        <span className="mt-0.5 max-w-[5.5rem] truncate text-[10px] leading-snug tabular-nums text-zinc-600 dark:text-zinc-300">
          {value}
        </span>
      </span>
    );
  }

  return (
    <span
      className={`${shell} ml-auto hidden w-[8.5rem] px-2 py-1 md:flex`}
    >
      {label}
      <span className="mt-0.5 w-full truncate text-xs leading-snug tabular-nums text-zinc-600 dark:text-zinc-300">
        {value}
      </span>
    </span>
  );
}

function ProjectRows({ projects }: { projects: ProjectRow[] }) {
  return (
    <ul role="rowgroup">
      {projects.map((project) => (
        <li
          key={project.id}
          role="row"
          className={`${projectRowGridClass} border-b border-black/10 py-3 text-sm dark:border-white/10`}
        >
          <div className="flex min-w-0 w-full items-center gap-2 md:contents">
            <span className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
              <span
                aria-hidden
                className={`size-2 shrink-0 rounded-full ${
                  project.isPrio
                    ? "bg-green-500"
                    : project.status === "active"
                      ? "border border-black dark:border-white"
                      : "invisible"
                }`}
              />
              {project.isPrio ? (
                <span className="sr-only">priority</span>
              ) : project.status === "active" ? (
                <span className="sr-only">active</span>
              ) : null}
              <Link
                href={`/projects/${project.id}`}
                prefetch={false}
                className="min-w-0 truncate font-medium hover:underline"
              >
                {project.name}
              </Link>
            </span>
            <LastUpdatedBadge project={project} variant="mobile" />
            <DeadlineCell targetDate={project.targetDate} variant="mobile" />
          </div>
          <span className="hidden justify-end md:flex">
            <LastUpdatedBadge project={project} variant="desktop" />
          </span>
          <DeadlineCell targetDate={project.targetDate} variant="desktop" />
        </li>
      ))}
    </ul>
  );
}

function StatusSection({
  status,
  projects,
  defaultOpen = false,
}: {
  status: string;
  projects: ProjectRow[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="mt-2 flex w-full items-center justify-between border-b border-black/10 py-3 text-left dark:border-white/10"
      >
        <span className="text-base font-semibold tracking-tight capitalize">
          {status}
          <span className="ml-2 text-sm font-normal text-zinc-400">
            ({projects.length})
          </span>
        </span>
        <span
          aria-hidden
          className={`mr-1 inline-block size-1.5 border-b border-r border-current transition-transform ${
            open ? "rotate-45" : "-rotate-45"
          }`}
        />
      </button>
      {open ? <ProjectRows projects={projects} /> : null}
    </section>
  );
}

export function ProjectList({
  sections,
}: {
  sections: { status: string; projects: ProjectRow[] }[];
}) {
  return (
    <div role="table" aria-label="Projects">
      {sections.map((section) => (
        <StatusSection
          key={section.status}
          status={section.status}
          projects={section.projects}
          defaultOpen={section.status === "active"}
        />
      ))}
    </div>
  );
}
