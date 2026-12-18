"use client";

import { logoutAction } from "@/app/login/actions";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function UserMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center rounded-md border border-black/15 bg-white px-3 py-2 text-sm font-medium text-foreground hover:bg-black/5 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-white/10"
      >
        Hi {name}
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-2 min-w-40 rounded-md border border-black/10 bg-white py-1 shadow-sm dark:border-white/10 dark:bg-zinc-900"
        >
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/10"
          >
            <span aria-hidden>⚙️</span>
            Settings
          </Link>
          <div
            className="my-1 border-t border-black/10 dark:border-white/10"
            aria-hidden
          />
          <form action={logoutAction}>
            <button
              type="submit"
              role="menuitem"
              className="block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-black/5 dark:hover:bg-white/10"
            >
              Log out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}