import { MilestonesList } from "@/components/MilestonesList";
import { Suspense } from "react";

export default function MilestonesPage() {
  return (
    <div className="min-w-0 px-8 pt-10 pb-16">
      <h1 className="text-base font-semibold tracking-tight">Milestones</h1>
      <Suspense
        fallback={<p className="mt-4 text-sm text-zinc-400">Loading…</p>}
      >
        <MilestonesList />
      </Suspense>
    </div>
  );
}