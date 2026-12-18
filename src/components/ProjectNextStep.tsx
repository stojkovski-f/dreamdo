"use client";

import { createTaskAsNextStep } from "@/app/projects/actions";
import { TaskRows, type ProjectTaskItem } from "@/components/ProjectTasks";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function ProjectNextStep({
  projectId,
  nextTaskId,
  task,
  initialFocusTaskId = null,
}: {
  projectId: string;
  nextTaskId: string | null;
  task: ProjectTaskItem | null;
  initialFocusTaskId?: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [focusTaskId, setFocusTaskId] = useState<string | null>(
    initialFocusTaskId,
  );
  const hasNextStep = Boolean(nextTaskId && task);

  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Next Step</h2>
        {!hasNextStep ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              startTransition(async () => {
                const created = await createTaskAsNextStep(projectId);
                setFocusTaskId(created.id);
                router.refresh();
              });
            }}
            className="shrink-0 text-xs text-zinc-500 hover:text-foreground disabled:opacity-50"
          >
            + next step
          </button>
        ) : null}
      </div>
      {hasNextStep && task && nextTaskId ? (
        <TaskRows
          tasks={[task]}
          editableNames
          nextTaskId={nextTaskId}
          focusTaskId={focusTaskId}
          onFocusTaskEditDone={() => setFocusTaskId(null)}
        />
      ) : (
        <p className="mt-2 text-sm text-zinc-500">
          Define next step for this project.
        </p>
      )}
    </section>
  );
}