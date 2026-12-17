import { AddIdentityStatementButton } from "@/components/AddIdentityStatementButton";
import { IdentityStatementsList } from "@/components/IdentityStatementsList";
import { Suspense } from "react";

export default function IdentityPage() {
  return (
    <div className="min-w-0 px-8 pt-10 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h1 className="text-base font-semibold tracking-tight">Identity</h1>
        <AddIdentityStatementButton />
      </div>
      <Suspense
        fallback={<p className="mt-4 text-sm text-zinc-400">Loading…</p>}
      >
        <IdentityStatementsList />
      </Suspense>
    </div>
  );
}