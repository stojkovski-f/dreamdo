import { requireUser } from "@/lib/auth/require-user";
import { latestProjectUpdateDates } from "@/lib/project-latest-update";
import {
  daysSince,
  updateTone,
  updateToneDotClass,
  worstUpdateTone,
} from "@/lib/project-update-tone";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function TopPrioNavLabel() {
  await connection();
  const user = await requireUser();
  const now = new Date();
  const [prios, lastUpdates] = await Promise.all([
    prisma.project.findMany({
      where: { isPrio: true, userId: user.id },
      select: { id: true },
    }),
    latestProjectUpdateDates(user.id),
  ]);
  const tone = worstUpdateTone(
    prios.map((project) => {
      const lastUpdateAt = lastUpdates.get(project.id);
      return lastUpdateAt
        ? updateTone(daysSince(lastUpdateAt, now))
        : ("older" as const);
    }),
  );

  return (
    <span className="inline-flex items-center gap-2">
      {tone ? (
        <span
          aria-hidden
          className={`size-2 shrink-0 rounded-full ${updateToneDotClass[tone]}`}
        />
      ) : null}
      top prios ({prios.length})
    </span>
  );
}