"use client";

import { AddMilestoneDialog } from "@/components/AddMilestoneDialog";
import {
  MilestoneFlagIcon,
  MilestoneStarIcon,
} from "@/components/MilestoneIcons";
import type { FeelingOption } from "@/lib/feeling-options";
import type { IdentityStatementOption } from "@/lib/identity-options";
import type { ProjectMilestoneItem } from "@/lib/project-page-data";
import { useState } from "react";

function MilestoneRow({
  icon,
  title,
  description,
  meta,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string | null;
  meta?: string;
}) {
  return (
    <li className="flex gap-3 border-b border-black/10 py-4 last:border-0 dark:border-white/10">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? (
          <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-500">
            {description}
          </p>
        ) : null}
        {meta ? (
          <p className="mt-1 text-xs text-zinc-400">{meta}</p>
        ) : null}
      </div>
    </li>
  );
}

function formatMilestoneMeta(milestone: ProjectMilestoneItem) {
  const parts: string[] = [];
  if (milestone.feeling) {
    parts.push(milestone.feeling.emoji);
  }
  parts.push(milestone.createdAt);
  return parts.join(" · ");
}

export function ProjectMilestonesColumn({
  projectId,
  projectStartedLabel,
  milestones,
  feelings,
  identityStatements,
}: {
  projectId: string;
  projectStartedLabel: string;
  milestones: ProjectMilestoneItem[];
  feelings: FeelingOption[];
  identityStatements: IdentityStatementOption[];
}) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <aside className="sticky top-8 min-w-0 flex-1 self-start border-l border-black/10 px-6 dark:border-white/10">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Milestones</h2>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="text-xs text-zinc-500 hover:text-foreground"
        >
          add milestone
        </button>
      </div>
      <ul className="mt-2">
        {milestones.map((milestone) => (
          <MilestoneRow
            key={milestone.id}
            icon={
              milestone.isAchievement ? (
                <MilestoneStarIcon className="size-5 text-amber-500" />
              ) : (
                <MilestoneFlagIcon className="text-xl" />
              )
            }
            title={milestone.title}
            description={milestone.description}
            meta={formatMilestoneMeta(milestone)}
          />
        ))}
        <MilestoneRow
          icon={<MilestoneFlagIcon className="text-xl" />}
          title={`Project started ${projectStartedLabel}`}
        />
      </ul>
      <AddMilestoneDialog
        projectId={projectId}
        feelings={feelings}
        identityStatements={identityStatements}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </aside>
  );
}