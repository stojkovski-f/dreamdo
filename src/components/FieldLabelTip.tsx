function tipText(fieldName: string, entity: "milestone" | "objective") {
  const noun = entity === "objective" ? "an objective" : "a milestone";
  return `Tip: write the ${fieldName} as if it is already ${noun} you have reached.`;
}

export function InfoTip({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`group relative inline-flex align-middle ${className ?? ""}`}>
      <span
        tabIndex={0}
        className="inline-flex size-4 cursor-help items-center justify-center rounded-full text-[10px] font-semibold leading-none text-zinc-400 ring-1 ring-zinc-300 hover:text-foreground focus:outline-none focus:ring-foreground dark:ring-zinc-600"
        aria-label={text}
      >
        i
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 z-30 mb-1.5 hidden w-56 rounded-md border border-black/10 bg-white px-2.5 py-2 text-xs font-normal normal-case tracking-normal text-zinc-600 shadow-sm group-hover:block group-focus-within:block dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
      >
        {text}
      </span>
    </span>
  );
}

export function FieldLabelTip({
  fieldName,
  entity,
}: {
  fieldName: string;
  entity: "milestone" | "objective";
}) {
  return (
    <InfoTip text={tipText(fieldName, entity)} />
  );
}