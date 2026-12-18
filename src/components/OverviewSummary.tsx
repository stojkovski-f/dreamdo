import { OverviewMetric } from "@/components/OverviewMetric";
import { ProjectStatus } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export async function OverviewSummary() {
  await connection();
  const user = await requireUser();
  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const upcomingEnd = new Date(today);
  upcomingEnd.setDate(upcomingEnd.getDate() + 8);

  const owned = { userId: user.id };
  const [totalProjects, activeProjects, tasksUpcoming, prioCount] =
    await Promise.all([
      prisma.project.count({ where: owned }),
      prisma.project.count({
        where: { ...owned, status: ProjectStatus.active },
      }),
      prisma.task.count({
        where: {
          userId: user.id,
          scheduledAt: { gte: tomorrow, lt: upcomingEnd },
        },
      }),
      prisma.project.count({ where: { ...owned, isPrio: true } }),
    ]);

  return (
    <section className="min-w-0 rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
        Summary
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <OverviewMetric label="Total projects">
          <p className="text-3xl font-light leading-none text-foreground">
            {totalProjects}
          </p>
        </OverviewMetric>

        <OverviewMetric label="Active">
          <p className="text-3xl font-light leading-none text-foreground">
            {activeProjects}
          </p>
        </OverviewMetric>

        <OverviewMetric label="Top prios">
          <p className="text-2xl font-light leading-none text-foreground">
            {prioCount}
          </p>
        </OverviewMetric>

        <OverviewMetric label="Tasks · next 7d">
          <p className="text-2xl font-light leading-none text-foreground">
            {tasksUpcoming}
          </p>
        </OverviewMetric>
      </div>
    </section>
  );
}