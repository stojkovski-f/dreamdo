import {
  formatProjectStatusLabel,
  projectStatusDotClass,
} from "@/lib/project-status-style";

export function ProjectStatusChip({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-sm dark:border-white/10 dark:bg-zinc-900">
      <span
        aria-hidden
        className={`size-2 shrink-0 rounded-full ${projectStatusDotClass(status)}`}
      />
      {formatProjectStatusLabel(status)}
    </span>
  );
}