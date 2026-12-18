"use client";

import { deleteDream, updateDream } from "@/app/dreams/actions";
import {
  AddMilestoneDialog,
  type MilestoneProjectOption,
} from "@/components/AddMilestoneDialog";
import type { MilestoneFeelingOption } from "@/lib/feeling-options";
import type { IdentityStatementOption } from "@/lib/identity-options";
import { dreamToMilestoneDefaults } from "@/lib/dream-milestone-defaults";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

export type DreamListRow = {
  id: string;
  description: string;
};

const editFieldClass =
  "min-w-0 flex-1 rounded-md border border-black/15 bg-white px-2 py-1 text-sm leading-relaxed outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

function DreamMenu({
  onMakeMilestone,
  onDelete,
}: {
  onMakeMilestone: () => void;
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
        aria-label="dream options"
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
          className="absolute right-0 z-10 mt-1 min-w-40 rounded-md border border-black/10 bg-white py-1 shadow-sm dark:border-white/10 dark:bg-zinc-900"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onMakeMilestone();
            }}
            className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
          >
            make milestone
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

function EditableDreamText({
  description,
  onSave,
}: {
  description: string;
  onSave: (value: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(description);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editing) setDraft(description);
  }, [description, editing]);

  useEffect(() => {
    if (editing) {
      textareaRef.current?.focus();
      textareaRef.current?.select();
    }
  }, [editing]);

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="min-w-0 flex-1 whitespace-pre-wrap text-left text-sm leading-relaxed text-foreground"
      >
        {description}
      </button>
    );
  }

  return (
    <textarea
      ref={textareaRef}
      value={draft}
      rows={Math.min(8, Math.max(3, draft.split("\n").length + 1))}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        setEditing(false);
        const trimmed = draft.trim();
        if (!trimmed || trimmed === description) {
          setDraft(description);
          return;
        }
        onSave(trimmed);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setDraft(description);
          setEditing(false);
        }
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.currentTarget.blur();
        }
      }}
      className={editFieldClass}
    />
  );
}

export function DreamsListTable({
  dreams,
  projects,
  feelings,
  identityStatements,
}: {
  dreams: DreamListRow[];
  projects: MilestoneProjectOption[];
  feelings: MilestoneFeelingOption[];
  identityStatements: IdentityStatementOption[];
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [milestoneDream, setMilestoneDream] = useState<DreamListRow | null>(
    null,
  );

  const milestoneDefaults = milestoneDream
    ? dreamToMilestoneDefaults(milestoneDream.description)
    : { title: "", description: "" };

  return (
    <>
      <ul className="mt-4 max-w-2xl">
        {dreams.map((dream) => (
          <li
            key={dream.id}
            className="flex items-start gap-2 border-b border-black/10 py-3 dark:border-white/10"
          >
            <EditableDreamText
              description={dream.description}
              onSave={(value) => {
                startTransition(async () => {
                  await updateDream(dream.id, value);
                  router.refresh();
                });
              }}
            />
            <DreamMenu
              onMakeMilestone={() => setMilestoneDream(dream)}
              onDelete={() => {
                startTransition(async () => {
                  await deleteDream(dream.id);
                  router.refresh();
                });
              }}
            />
          </li>
        ))}
      </ul>
      <AddMilestoneDialog
        feelings={feelings}
        identityStatements={identityStatements}
        projects={projects}
        open={milestoneDream !== null}
        onClose={() => setMilestoneDream(null)}
        defaultTitle={milestoneDefaults.title}
        defaultDescription={milestoneDefaults.description}
        defaultIsAchievement={milestoneDream !== null}
        onAfterCreate={
          milestoneDream
            ? async () => {
                await deleteDream(milestoneDream.id);
              }
            : undefined
        }
      />
    </>
  );
}