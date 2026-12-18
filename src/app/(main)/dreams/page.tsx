import { AddDreamButton } from "@/components/AddDreamButton";
import { DreamsList } from "@/components/DreamsList";
import { Suspense } from "react";

export default function DreamsPage() {
  return (
    <div className="min-w-0 px-8 pt-10 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h1 className="text-base font-semibold tracking-tight">Dreams</h1>
        <AddDreamButton />
      </div>
      <Suspense
        fallback={<p className="mt-4 text-sm text-zinc-400">Loading…</p>}
      >
        <DreamsList />
      </Suspense>
    </div>
  );
}