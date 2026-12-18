"use client";

import {
  EditMilestoneDialog,
  type MilestoneEditValues,
} from "@/components/EditMilestoneDialog";
import {
  MilestoneFlagIcon,
  MilestoneStarIcon,
} from "@/components/MilestoneIcons";
import type { MilestoneFeelingOption } from "@/lib/feeling-options";
import type { IdentityStatementOption } from "@/lib/identity-options";
import Link from "next/link";
import { useState } from "react";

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

export type MilestoneListRow = MilestoneEditValues & {
  feelingEmoji: string | null;
  feelingName: string | null;
  projectId: string;
  projectName: string;
};

export function MilestonesListTable({
  milestones,
  feelings,
  identityStatements,
}: {
  milestones: MilestoneListRow[];
  feelings: MilestoneFeelingOption[];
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