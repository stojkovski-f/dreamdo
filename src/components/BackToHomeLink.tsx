import Link from "next/link";

export function BackToHomeLink({ className }: { className?: string }) {
  return (
    <Link href="/?landing=1" className={className}>
      <span className="inline-flex items-center gap-1.5">
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="size-4 shrink-0"
        >
          <path
            d="M12.5 15 7.5 10l5-5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        go back to Homepage
      </span>
    </Link>
  );
}