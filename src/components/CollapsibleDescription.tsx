"use client";

import { useLayoutEffect, useRef, useState } from "react";

export function CollapsibleDescription({ text }: { text: string }) {
  const trimmed = text.trim();
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const el = paragraphRef.current;
    if (!el) return;
    if (expanded) {
      setTruncated(true);
      return;
    }
    setTruncated(el.scrollHeight > el.clientHeight + 1);
  }, [trimmed, expanded]);

  if (!trimmed) return null;

  return (
    <section className="min-w-0">
      <h2 className="text-sm font-semibold tracking-tight">Description</h2>
      <p
        ref={paragraphRef}
        className={`mt-2 whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300 ${
          expanded ? "" : "line-clamp-2"
        }`}
      >
        {trimmed}
      </p>
      {truncated ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 text-sm text-zinc-500 hover:text-foreground"
        >
          {expanded ? "show less" : "show more"}
        </button>
      ) : null}
    </section>
  );
}