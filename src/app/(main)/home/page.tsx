import { OverviewActivity } from "@/components/OverviewActivity";
import { ProjectNextStepsCard } from "@/components/ProjectNextStepsCard";
import { OverviewSummary } from "@/components/OverviewSummary";
import { AchievementsCard } from "@/components/AchievementsCard";
import { CompletedProjectsCard } from "@/components/CompletedProjectsCard";
import { ProjectUpdatesChart } from "@/components/ProjectUpdatesChart";
import { DefineNextStepsCard } from "@/components/DefineNextStepsCard";
import { DoneTodayCard } from "@/components/DoneTodayCard";
import { TasksDoneTodayCard } from "@/components/TasksDoneTodayCard";
import { TodayCard } from "@/components/TodayCard";
import { MissedAppointmentsCard } from "@/components/MissedAppointmentsCard";
import { UpcomingCard } from "@/components/UpcomingCard";
import { Suspense } from "react";

function TodayCardFallback() {
  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">To-do Today</h2>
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

function MissedAppointmentsCardFallback() {
  return null;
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
      <h2 className="text-base font-semibold tracking-tight">
        Projects Updated Today
      </h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

function OverviewSummaryFallback() {
  return (
    <section className="rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
        Health check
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

function AchievementsCardFallback() {
  return (
    <section className="rounded-lg border border-black/20 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Achievements</h2>
      <p className="mt-3 text-sm text-zinc-400">Loading…</p>
    </section>
  );
}

export default function Home() {
  return (
    <div className="px-4 pt-4 pb-16 md:px-8 md:pt-6">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex w-full min-w-0 flex-col gap-6">
          <Suspense fallback={<OverviewSummaryFallback />}>
            <OverviewSummary />
          </Suspense>
          <Suspense fallback={<TodayCardFallback />}>
            <TodayCard />
          </Suspense>
          <Suspense fallback={<UpcomingCardFallback />}>
            <UpcomingCard />
          </Suspense>
          <Suspense fallback={<MissedAppointmentsCardFallback />}>
            <MissedAppointmentsCard />
          </Suspense>
          <Suspense fallback={<DefineNextStepsCardFallback />}>
            <DefineNextStepsCard />
          </Suspense>
          <Suspense fallback={null}>
            <TasksDoneTodayCard />
          </Suspense>
          <Suspense fallback={<DoneTodayCardFallback />}>
            <DoneTodayCard />
          </Suspense>
        </div>
        <div className="flex w-full min-w-0 flex-col gap-4">
          <Suspense fallback={<ProjectNextStepsCardFallback />}>
            <ProjectNextStepsCard />
          </Suspense>
        </div>
        <div className="flex w-full min-w-0 flex-col gap-4">
          <Suspense fallback={<OverviewActivityFallback />}>
            <OverviewActivity />
          </Suspense>
          <Suspense fallback={<ProjectUpdatesChartFallback />}>
            <ProjectUpdatesChart />
          </Suspense>
          <Suspense fallback={<CompletedProjectsCardFallback />}>
            <CompletedProjectsCard />
          </Suspense>
          <Suspense fallback={<AchievementsCardFallback />}>
            <AchievementsCard />
          </Suspense>
        </div>
      </div>
    </div>
  );
}