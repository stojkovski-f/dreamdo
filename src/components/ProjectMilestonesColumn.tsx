"use client";

import { createMilestone } from "@/app/projects/actions";
import {
  MilestoneFlagIcon,
  MilestoneStarIcon,
} from "@/components/MilestoneIcons";
import type { FeelingOption } from "@/lib/feeling-options";
import type { ProjectMilestoneItem } from "@/lib/project-page-data";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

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

function AddMilestoneDialog({
  projectId,
  feelings,
  open,
  onClose,
}: {
  projectId: string;
  feelings: FeelingOption[];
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
            await createMilestone(projectId, formData);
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
        <h2 className="text-base font-semibold tracking-tight">Add milestone</h2>
        <label className="text-sm">
          Title
          <input name="title" required className={fieldClass} />
        </label>
        <label className="text-sm">
          Description
          <textarea name="description" rows={3} className={fieldClass} />
        </label>
        <label className="text-sm">
          How it made you feel?
          <select name="feelingId" defaultValue="" className={fieldClass}>
            <option value="">—</option>
            {feelings.map((feeling) => (
              <option key={feeling.id} value={feeling.id}>
                {feeling.emoji} {feeling.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input name="isAchievement" type="checkbox" className="size-4" />
          Achievement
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

export function ProjectMilestonesColumn({
  projectId,
  projectStartedLabel,
  milestones,
  feelings,
}: {
  projectId: string;
  projectStartedLabel: string;
  milestones: ProjectMilestoneItem[];
  feelings: FeelingOption[];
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
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </aside>
  );
}