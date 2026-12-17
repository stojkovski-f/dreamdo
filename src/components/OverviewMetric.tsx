import type { ReactNode } from "react";

export function OverviewMetric({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-black bg-transparent px-3 py-2.5 dark:border-white ${className}`}
    >
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <div className="mt-0.5 tabular-nums">{children}</div>
    </div>
  );
}