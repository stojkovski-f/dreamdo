"use client";

import { deleteIdentityStatement } from "@/app/identity/actions";
import { IdentityStatementText } from "@/components/IdentityStatementText";
import {
  IdentityStatementFormDialog,
  type IdentityStatementRow,
} from "@/components/IdentityStatementFormDialog";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

function IdentityStatementMenu({
  onEdit,
  onDelete,
}: {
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
        aria-label="identity statement options"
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

export function IdentityStatementsListTable({
  statements,
}: {
  statements: IdentityStatementRow[];
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [editing, setEditing] = useState<IdentityStatementRow | null>(null);

  return (
    <>
      <ul className="mt-4 max-w-2xl">
        {statements.map((statement) => (
          <li
            key={statement.id}
            className="flex items-start gap-2 border-b border-black/10 py-3 dark:border-white/10"
          >
            <div className="flex min-w-0 flex-1 items-start gap-2">
              <IdentityStatementText
                iam={statement.iam}
                because={statement.because}
                when={statement.when}
              />
              {statement.milestoneUseCount > 0 ? (
                <span
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold tabular-nums text-background"
                  title={`Used in ${statement.milestoneUseCount} milestone${statement.milestoneUseCount === 1 ? "" : "s"}`}
                  aria-label={`Used in ${statement.milestoneUseCount} milestone${statement.milestoneUseCount === 1 ? "" : "s"}`}
                >
                  {statement.milestoneUseCount}
                </span>
              ) : null}
            </div>
            <IdentityStatementMenu
              onEdit={() => setEditing(statement)}
              onDelete={() => {
                startTransition(async () => {
                  await deleteIdentityStatement(statement.id);
                  router.refresh();
                });
              }}
            />
          </li>
        ))}
      </ul>
      <IdentityStatementFormDialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        statement={editing}
      />
    </>
  );
}