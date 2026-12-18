"use client";

import { deleteMilestone } from "@/app/projects/actions";
import { AddMilestoneDialog } from "@/components/AddMilestoneDialog";
import { EditMilestoneDialog } from "@/components/EditMilestoneDialog";
import {
  MilestoneFlagIcon,
  MilestoneStarIcon,
} from "@/components/MilestoneIcons";
import type { MilestoneFeelingOption } from "@/lib/feeling-options";
import type { IdentityStatementOption } from "@/lib/identity-options";
import type { ProjectMilestoneItem } from "@/lib/project-page-data";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

function MilestoneMenu({
  title,
  onEdit,
  onDelete,
}: {
  title: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={`Options for ${title}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="flex size-7 items-center justify-center gap-0.5 rounded-md text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
      >
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
        <span className="size-1 rounded-full bg-current" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-1 min-w-36 rounded-md border border-black/10 bg-white py-1 shadow-sm dark:border-white/10 dark:bg-zinc-900"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
          >
            edit
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-500 dark:hover:bg-red-950/40"
          >
            delete
          </button>
        </div>
      ) : null}
    </div>
  );
}

function MilestoneRow({
  icon,
  title,
  description,
  meta,
  menu,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string | null;
  meta?: string;
  menu?: React.ReactNode;
}) {
  return (
    <li className="flex gap-3 border-b border-black/10 py-4 last:border-0 dark:border-white/10">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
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
      {menu ? <div className="shrink-0">{menu}</div> : null}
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
  placement = "rail",
}: {
  projectId: string;
  projectStartedLabel: string;
  milestones: ProjectMilestoneItem[];
  feelings: MilestoneFeelingOption[];
  identityStatements: IdentityStatementOption[];
  /** `main` — under tasks in the left column (&lt;1270px). `rail` — beside tasks (≥1270px). */
  placement?: "main" | "rail";
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectMilestoneItem | null>(null);

  return (
    <aside
      className={
        placement === "main"
          ? "w-full min-w-0 border-t border-black/10 pt-6 dark:border-white/10"
          : "w-full min-w-0 self-start border-t border-black/10 pt-6 dark:border-white/10 min-[1270px]:border-t-0 min-[1270px]:pt-0 max-[1604px]:min-[1270px]:pr-10 min-[1605px]:sticky min-[1605px]:top-8 min-[1605px]:flex-1 min-[1605px]:border-l min-[1605px]:px-6 min-[1605px]:pr-6"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Milestones</h2>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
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
            menu={
              <MilestoneMenu
                title={milestone.title}
                onEdit={() => setEditing(milestone)}
                onDelete={() => {
                  startTransition(async () => {
                    await deleteMilestone(milestone.id);
                    router.refresh();
                  });
                }}
              />
            }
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
        open={addOpen}
        onClose={() => setAddOpen(false)}
      />
      {editing ? (
        <EditMilestoneDialog
          milestone={editing}
          feelings={feelings}
          identityStatements={identityStatements}
          open
          onClose={() => setEditing(null)}
        />
      ) : null}
    </aside>
  );
}