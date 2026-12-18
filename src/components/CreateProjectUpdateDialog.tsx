"use client";

import { createProjectUpdate } from "@/app/projects/actions";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

export type ProjectUpdateProjectOption = {
  id: string;
  name: string;
};

export function CreateProjectUpdateDialog({
  open,
  onClose,
  projects,
  defaultProjectId,
}: {
  open: boolean;
  onClose: () => void;
  projects: ProjectUpdateProjectOption[];
  defaultProjectId: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setProjectId(defaultProjectId);
    setFormKey((value) => value + 1);
    const frame = requestAnimationFrame(() => {
      commentRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [defaultProjectId, open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="fixed left-1/2 top-[calc(50%-25vh)] z-50 w-[min(100%-2rem,28rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-black/10 bg-white p-0 text-foreground shadow-lg backdrop:bg-black/30 dark:border-white/10 dark:bg-zinc-900"
    >
      <form
        key={formKey}
        className="flex flex-col gap-4 p-5"
        action={(formData) => {
          const targetId = String(formData.get("projectId") ?? "").trim();
          const comment = String(formData.get("comment") ?? "").trim();
          if (!targetId || !comment) return;
          startTransition(async () => {
            await createProjectUpdate(targetId, formData);
            onClose();
            router.refresh();
          });
        }}
      >
        <h2 className="text-base font-semibold tracking-tight">New update</h2>
        <label className="text-sm">
          Project
          <select
            name="projectId"
            required
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            className={fieldClass}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Update
          <textarea
            ref={commentRef}
            name="comment"
            required
            rows={5}
            className={fieldClass}
          />
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-black/15 px-3 py-2 text-sm dark:border-white/15"
          >
            Discard
          </button>
          <button
            type="submit"
            disabled={pending || projects.length === 0}
            className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}