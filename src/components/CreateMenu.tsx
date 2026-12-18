"use client";

import { CreateProjectUpdateDialog } from "@/components/CreateProjectUpdateDialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type CreateMenuProjectOption = {
  id: string;
  name: string;
};

export function CreateMenu({
  projects,
  defaultProjectId,
}: {
  projects: CreateMenuProjectOption[];
  defaultProjectId: string;
}) {
  const linkItems = [
    { label: "project", href: "/projects/new" },
    { label: "task", href: "/tasks" },
    { label: "idea", href: "/ideas?new=1" },
  ] as const;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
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
    <>
      <div ref={rootRef} className="relative shrink-0">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-stretch overflow-hidden rounded-md border border-black/15 bg-white p-0 text-sm font-medium text-foreground hover:bg-black/5 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-white/10"
        >
          <span className="px-3 py-2">Create new</span>
          <span className="flex items-center px-3 text-2xl font-light leading-none text-zinc-400 dark:text-zinc-500">
            +
          </span>
        </button>
        {open ? (
          <div
            role="menu"
            className="absolute right-0 z-10 mt-2 min-w-36 rounded-md border border-black/10 bg-white py-1 shadow-sm dark:border-white/10 dark:bg-zinc-900"
          >
            {linkItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                role="menuitem"
                className="block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                setUpdateDialogOpen(true);
              }}
              className="block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/10"
            >
              update
            </button>
          </div>
        ) : null}
      </div>
      <CreateProjectUpdateDialog
        open={updateDialogOpen}
        onClose={() => setUpdateDialogOpen(false)}
        projects={projects}
        defaultProjectId={defaultProjectId}
      />
    </>
  );
}