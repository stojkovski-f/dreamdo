"use client";

import { createMilestone } from "@/app/projects/actions";
import type { FeelingOption } from "@/lib/feeling-options";
import type { IdentityStatementOption } from "@/lib/identity-options";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

export type MilestoneProjectOption = {
  id: string;
  name: string;
};

export function AddMilestoneDialog({
  feelings,
  open,
  onClose,
  projectId,
  projects,
  defaultTitle = "",
  defaultDescription = "",
  defaultIsAchievement = false,
  identityStatements = [],
  onAfterCreate,
}: {
  feelings: FeelingOption[];
  identityStatements?: IdentityStatementOption[];
  open: boolean;
  onClose: () => void;
  projectId?: string;
  projects?: MilestoneProjectOption[];
  defaultTitle?: string;
  defaultDescription?: string;
  defaultIsAchievement?: boolean;
  onAfterCreate?: () => void | Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const showProjectPicker = !projectId && projects && projects.length > 0;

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
        key={`${defaultTitle}|${defaultDescription}|${projectId ?? ""}|${defaultIsAchievement}`}
        className="relative flex flex-col gap-4 p-5"
        action={(formData) => {
          const targetProjectId =
            projectId ?? String(formData.get("projectId") ?? "");
          if (!targetProjectId) return;
          startTransition(async () => {
            await createMilestone(targetProjectId, formData);
            await onAfterCreate?.();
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
        {showProjectPicker ? (
          <label className="text-sm">
            Project
            <select
              name="projectId"
              required
              defaultValue={projects[0]?.id ?? ""}
              className={fieldClass}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="text-sm">
          Title
          <input
            name="title"
            required
            defaultValue={defaultTitle}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          Description
          <textarea
            name="description"
            rows={3}
            defaultValue={defaultDescription}
            className={fieldClass}
          />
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
        <label className="text-sm">
          Identity alignment
          <select
            name="identityStatementId"
            defaultValue=""
            className={fieldClass}
          >
            <option value="">—</option>
            {identityStatements.map((statement) => (
              <option key={statement.id} value={statement.id}>
                {statement.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            name="isAchievement"
            type="checkbox"
            defaultChecked={defaultIsAchievement}
            className="size-4"
          />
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
            disabled={pending || (!projectId && !showProjectPicker)}
            className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}