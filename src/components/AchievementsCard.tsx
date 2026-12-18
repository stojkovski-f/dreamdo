import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { connection } from "next/server";

function monthsAgo(months: number, from = new Date()) {
  const date = new Date(from);
  date.setMonth(date.getMonth() - months);
  return date;
}

export async function AchievementsCard() {
  await connection();
  const user = await requireUser();
  const since = monthsAgo(6);

  const achievements = await prisma.milestone.findMany({
    where: {
      isAchievement: true,
      createdAt: { gte: since },
      project: { userId: user.id },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      projectId: true,
    },
  });

  return (
    <section className="min-w-0 rounded-lg border border-black/20 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">Achievements</h2>
      {achievements.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">No achievements in the last 6 months.</p>
      ) : (
        <ul className="mt-3">
          {achievements.map((achievement) => (
            <li
              key={achievement.id}
              className="flex gap-2 border-b border-black/10 py-2.5 last:border-0 dark:border-white/10"
            >
              <span className="shrink-0 text-sm leading-snug" aria-hidden>
                ⭐
              </span>
              <Link
                href={`/projects/${achievement.projectId}`}
                prefetch={false}
                className="min-w-0 truncate text-sm font-medium hover:underline"
                title={achievement.title}
              >
                {achievement.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}