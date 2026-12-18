import { FeelingsList } from "@/components/FeelingsList";
import { UserFeelingsList } from "@/components/UserFeelingsList";
import { Suspense } from "react";

function ColumnFallback() {
  return <p className="mt-4 text-sm text-zinc-400">Loading…</p>;
}

export default function FeelingsPage() {
  return (
    <div className="px-8 pt-10 pb-16">
      <h1 className="text-base font-semibold tracking-tight">Feelings</h1>
      <p className="mt-1 max-w-2xl text-sm text-zinc-500">
        Built-in feelings are shared by everyone. Add your own on the right for
        language that fits you.
      </p>
      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-12">
        <section>
          <h2 className="text-sm font-medium text-zinc-500">Built-in</h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Uses this year (milestones)
          </p>
          <Suspense fallback={<ColumnFallback />}>
            <FeelingsList />
          </Suspense>
        </section>
        <section>
          <Suspense fallback={<ColumnFallback />}>
            <UserFeelingsList />
          </Suspense>
        </section>
      </div>
    </div>
  );
}