import { OverviewActivity } from "@/components/OverviewActivity";
import { ProjectNextStepsCard } from "@/components/ProjectNextStepsCard";
import { OverviewSummary } from "@/components/OverviewSummary";
import { CompletedProjectsCard } from "@/components/CompletedProjectsCard";
import { ProjectUpdatesChart } from "@/components/ProjectUpdatesChart";
import { DefineNextStepsCard } from "@/components/DefineNextStepsCard";
import { DoneTodayCard } from "@/components/DoneTodayCard";
import { TodayCard } from "@/components/TodayCard";
import { UpcomingCard } from "@/components/UpcomingCard";
import { Suspense } from "react";

function TodayCardFallback() {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Today</h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function UpcomingCardFallback() {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Upcoming</h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function DefineNextStepsCardFallback() {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">
        Define next steps for
      </h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function DoneTodayCardFallback() {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Done today</h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function OverviewSummaryFallback() {
  return (
    <section className="rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
        Summary
      </p>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function OverviewActivityFallback() {
  return (
    <section className="rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
        Activity
      </p>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function ProjectNextStepsCardFallback() {
  return (
    <section className="rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <h2 className="text-base font-semibold tracking-tight">
        Project Next Steps
      </h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function ProjectUpdatesChartFallback() {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Projects updated</h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function CompletedProjectsCardFallback() {
  return (
    <section className="rounded-lg border border-black/20 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">
        Completed projects
      </h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

export default function Home() {
  return (
    <div className="px-8 pt-6 pb-16">
      <div className="grid grid-cols-3 items-start gap-6">
        <div className="flex flex-col gap-6">
          <Suspense fallback={<TodayCardFallback />}>
            <TodayCard />
          </Suspense>
          <Suspense fallback={<UpcomingCardFallback />}>
            <UpcomingCard />
          </Suspense>
          <Suspense fallback={<DefineNextStepsCardFallback />}>
            <DefineNextStepsCard />
          </Suspense>
          <Suspense fallback={<DoneTodayCardFallback />}>
            <DoneTodayCard />
          </Suspense>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Suspense fallback={<OverviewSummaryFallback />}>
            <OverviewSummary />
          </Suspense>
          <Suspense fallback={<OverviewActivityFallback />}>
            <OverviewActivity />
          </Suspense>
          <Suspense fallback={<ProjectNextStepsCardFallback />}>
            <ProjectNextStepsCard />
          </Suspense>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Suspense fallback={<ProjectUpdatesChartFallback />}>
            <ProjectUpdatesChart />
          </Suspense>
          <Suspense fallback={<CompletedProjectsCardFallback />}>
            <CompletedProjectsCard />
          </Suspense>
        </div>
      </div>
    </div>
  );
}