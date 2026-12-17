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
  "grid grid-cols-[minmax(0,1fr)_10.5rem_5.5rem_8.5rem] items-center gap-x-6";

function ProjectGridHeader() {
  return (
    <div
      className={`${projectRowGridClass} border-b border-black/10 pb-2 text-xs font-medium text-zinc-500 dark:border-white/10`}
      role="row"
    >
      <span className="flex min-w-0 items-center gap-2" role="columnheader">
        <span aria-hidden className="size-2 shrink-0" />
        Project Name
      </span>
      <span role="columnheader">Last Updated</span>
      <span role="columnheader">Status</span>
      <span className="text-right" role="columnheader">
        Target Date
      </span>
    </div>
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
          <span className="flex min-w-0 items-center gap-2">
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
              className="truncate font-medium hover:underline"
            >
              {project.name}
            </Link>
          </span>
          <span className="flex justify-start">
            {project.status === "active" &&
            project.lastUpdated &&
            project.updateTone ? (
              <span
                className={`inline-flex w-[10.5rem] items-center justify-center rounded-md border bg-transparent px-2 py-0.5 text-center text-xs leading-tight ${updateToneClass[project.updateTone]}`}
              >
                {project.lastUpdated}
              </span>
            ) : null}
          </span>
          <span className="text-zinc-500">{project.status}</span>
          <span className="text-right text-xs tabular-nums text-zinc-500">
            {project.targetDate ?? "—"}
          </span>
        </li>
      ))}
    </ul>
  );
}

function StatusSection({
  status,
  projects,
}: {
  status: string;
  projects: ProjectRow[];
}) {
  const [open, setOpen] = useState(false);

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
  active,
  sections,
}: {
  active: ProjectRow[];
  sections: { status: string; projects: ProjectRow[] }[];
}) {
  const hasProjects =
    active.length > 0 || sections.some((section) => section.projects.length > 0);

  return (
    <div role="table" aria-label="Projects">
      {hasProjects ? <ProjectGridHeader /> : null}
      {active.length > 0 ? <ProjectRows projects={active} /> : null}
      {sections.map((section) => (
        <StatusSection
          key={section.status}
          status={section.status}
          projects={section.projects}
        />
      ))}
    </div>
  );
}
