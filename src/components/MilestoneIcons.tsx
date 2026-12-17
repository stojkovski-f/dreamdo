export function MilestoneFlagIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block leading-none ${className ?? "text-lg"}`}
      role="img"
    >
      🚩
    </span>
  );
}

export function MilestoneStarIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
    >
      <path d="M10 3.25 11.85 7.1l4.15.6-3 2.93.7 4.13L10 12.77 6.3 14.76l.7-4.13-3-2.93 4.15-.6L10 3.25Z" />
    </svg>
  );
}