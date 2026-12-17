import { FeelingsList } from "@/components/FeelingsList";
import { Suspense } from "react";

export default function FeelingsPage() {
  return (
    <div className="px-8 pt-10 pb-16">
      <h1 className="text-base font-semibold tracking-tight">Feelings</h1>
      <Suspense
        fallback={<p className="mt-4 text-sm text-zinc-400">Loading…</p>}
      >
        <FeelingsList />
      </Suspense>
    </div>
  );
}