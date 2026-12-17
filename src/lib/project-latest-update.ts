import { prisma } from "@/lib/prisma";

export async function latestProjectUpdateDates(userId: string) {
  const rows = await prisma.projectUpdate.groupBy({
    by: ["projectId"],
    where: { project: { userId } },
    _max: { date: true },
  });

  const map = new Map<string, Date>();
  for (const row of rows) {
    if (row._max.date) map.set(row.projectId, row._max.date);
  }
  return map;
}