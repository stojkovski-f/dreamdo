"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

export type HealthCheckEntry = {
  ok: boolean;
  href?: string | null;
  label: string;
};

function HealthCheckItem({
  ok,
  href,
  children,
}: {
  ok: boolean;
  href?: string | null;
  children: ReactNode;
}) {
  const labelClass = `text-sm leading-snug ${
    ok ? "text-foreground" : "text-zinc-500 dark:text-zinc-400"
  }`;

  return (
    <li className="flex gap-2.5">
      <span
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center text-sm font-semibold leading-none ${
          ok
            ? "text-green-600 dark:text-green-500"
            : "text-red-600 dark:text-red-500"
        }`}
        aria-hidden
      >
        {ok ? "✓" : "×"}
      </span>
      {!ok && href ? (
        <Link
          href={href}
          className={`${labelClass} underline-offset-2 hover:text-foreground hover:underline`}
        >
          {children}
        </Link>
      ) : (
        <span className={labelClass}>{children}</span>
      )}
    </li>
  );
}

export function HealthCheckCard({ checks }: { checks: HealthCheckEntry[] }) {
  const [open, setOpen] = useState(false);
  const passed = checks.filter((check) => check.ok).length;
  const total = checks.length;
  const allPassed = passed === total;

  return (
    <section className="min-w-0 rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`Health check, ${passed} of ${total} passing`}
        className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 text-left"
      >
        <span
          className={`text-sm font-semibold leading-none ${
            allPassed
              ? "text-green-600 dark:text-green-500"
              : "text-red-600 dark:text-red-500"
          }`}
          aria-hidden
        >
          {allPassed ? "✓" : "×"}
        </span>
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Health check
        </span>
        <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          {passed}/{total}
        </span>
        <span className="ml-auto text-xs text-zinc-400" aria-hidden>
          {open ? "▾" : "▸"}
        </span>
      </button>

      {open ? (
        <ul className="mt-4 space-y-3" aria-label="Project health checks">
          {checks.map((check) => (
            <HealthCheckItem key={check.label} ok={check.ok} href={check.href}>
              {check.label}
            </HealthCheckItem>
          ))}
        </ul>
      ) : null}
    </section>
  );
}