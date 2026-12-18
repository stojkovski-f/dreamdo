export function BasicsDocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 80"
      fill="none"
      className={className}
    >
      <path
        d="M12 4h28l16 16v56a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z"
        className="fill-zinc-100 stroke-zinc-300 dark:fill-zinc-800 dark:stroke-zinc-600"
        strokeWidth="2"
      />
      <path
        d="M40 4v16h16"
        className="stroke-zinc-300 dark:stroke-zinc-600"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M18 34h28M18 44h28M18 54h20"
        className="stroke-zinc-400 dark:stroke-zinc-500"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}