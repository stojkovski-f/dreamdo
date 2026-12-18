import { IdeasList } from "@/components/IdeasList";
import { Suspense } from "react";

async function IdeasContent({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const { new: createNew } = await searchParams;
  return <IdeasList autoCreateNew={createNew === "1"} />;
}

export default function IdeasPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  return (
    <div className="min-w-0 px-4 pb-16 pt-10 md:px-8">
      <h1 className="text-base font-semibold tracking-tight">Ideas</h1>
      <Suspense
        fallback={<p className="mt-6 text-sm text-zinc-400">Loading…</p>}
      >
        <IdeasContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}