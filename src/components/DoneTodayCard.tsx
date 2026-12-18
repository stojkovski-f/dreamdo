import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export async function DoneTodayCard() {
  await connection();
  const user = await requireUser();
  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const updates = await prisma.projectUpdate.findMany({
    where: {
      project: { userId: user.id },
      date: {
        gte: today,
        lt: tomorrow,
      },
    },
    include: {
      project: { select: { name: true } },
    },
    orderBy: { date: "desc" },
  });

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">
        Projects Updated Today
      </h2>
      {updates.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">No project updates today.</p>
      ) : (
        <ul className="mt-3 space-y-4">
          {updates.map((update) => (
            <li
              key={update.id}
              className="border-b border-black/10 pb-4 last:border-0 last:pb-0 dark:border-white/10"
            >
              <p className="text-sm font-medium">{update.project.name}</p>
              <p className="mt-1 text-sm text-zinc-500">{update.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}