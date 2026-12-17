"use client";

import {
  RepeatingSchedulePanel,
  type RepeatingScheduleSavePayload,
} from "@/components/RepeatingSchedulePanel";
import type { RepeatingMonthlySettings } from "@/lib/task-repeating";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";

export type { RepeatingScheduleSavePayload };

export function RepeatingSchedulePopover({
  anchorRef,
  repeating,
  repeatingMonthly,
  repeatingMonthWeeks,
  open,
  onOpenChange,
  onSave,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  repeating: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: RepeatingScheduleSavePayload) => void;
} & RepeatingMonthlySettings) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      setPosition({ top: rect.bottom + 4, left: rect.left });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onOpenChange(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, onOpenChange, anchorRef]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={rootRef}
      style={{ top: position.top, left: position.left }}
      className="fixed z-50 w-52 rounded-md border border-black/10 bg-white p-3 shadow-lg dark:border-white/10 dark:bg-zinc-900"
    >
      <RepeatingSchedulePanel
        repeating={repeating}
        repeatingMonthly={repeatingMonthly}
        repeatingMonthWeeks={repeatingMonthWeeks}
        open={open}
        onSave={(payload) => {
          onSave(payload);
          onOpenChange(false);
        }}
      />
    </div>,
    document.body,
  );
}