"use client";

import { DEMO_SESSION_MINUTES } from "@/lib/demo-config";
import { useEffect, useState } from "react";

function formatRemaining(ms: number) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

export function DemoSessionBanner({ expiresAtIso }: { expiresAtIso: string }) {
  const expiresAt = new Date(expiresAtIso).getTime();
  const [remainingMs, setRemainingMs] = useState(() => expiresAt - Date.now());
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    const tick = () => setRemainingMs(expiresAt - Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);

  useEffect(() => {
    if (remainingMs > 0 || ending) return;

    async function endDemo() {
      setEnding(true);
      try {
        await fetch("/api/demo/end", { method: "POST" });
      } finally {
        window.location.href = "/";
      }
    }

    void endDemo();
  }, [remainingMs, ending]);

  return (
    <div
      role="status"
      className="border-b border-amber-300/80 bg-amber-100 px-4 py-2.5 text-center text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/80 dark:text-amber-100"
    >
      <strong>Demo mode</strong> — sample data only. This session will end and reset
      in{" "}
      <span className="tabular-nums font-medium">
        {formatRemaining(remainingMs)}
      </span>{" "}
      (max {DEMO_SESSION_MINUTES} minutes), then you&apos;ll return to the landing
      page.
    </div>
  );
}