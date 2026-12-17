export function ProjectGoalLine({ goal }: { goal: string | null }) {
  const trimmed = goal?.trim();
  if (!trimmed) return null;

  return (
    <p className="flex items-start gap-2 text-sm text-foreground">
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="mt-0.5 size-4 shrink-0 text-zinc-500"
      >
        <circle cx="10" cy="10" r="7.25" />
        <path d="M10 3.5v14M3.5 10h13" />
        <circle cx="10" cy="10" r="2.25" fill="currentColor" stroke="none" />
      </svg>
      <span className="min-w-0">{trimmed}</span>
    </p>
  );
}