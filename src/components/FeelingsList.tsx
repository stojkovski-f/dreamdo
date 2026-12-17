import { requireUser } from "@/lib/auth/require-user";
import { ensureDefaultFeelings } from "@/lib/default-feelings";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

function yearBoundsFor(date: Date) {
  const year = date.getFullYear();
  return {
    start: new Date(year, 0, 1),
    end: new Date(year + 1, 0, 1),
  };
}

export async function FeelingsList() {
  await connection();
  await ensureDefaultFeelings();
  const user = await requireUser();
  const { start: yearStart, end: yearEnd } = yearBoundsFor(new Date());

  const [feelings, milestoneCounts] = await Promise.all([
    prisma.feeling.findMany(),
    prisma.milestone.groupBy({
      by: ["feelingId"],
      where: {
        project: { userId: user.id },
        feelingId: { not: null },
        createdAt: { gte: yearStart, lt: yearEnd },
      },
      _count: { _all: true },
    }),
  ]);

  if (feelings.length === 0) {
    return <p className="mt-4 text-sm text-zinc-500">No feelings yet.</p>;
  }

  const usesThisYear = new Map<string, number>();
  for (const row of milestoneCounts) {
    if (row.feelingId) {
      usesThisYear.set(row.feelingId, row._count._all);
    }
  }

  const rows = feelings
    .map((feeling) => ({
      feeling,
      usesThisYear: usesThisYear.get(feeling.id) ?? 0,
    }))
    .sort((a, b) => {
      if (b.usesThisYear !== a.usesThisYear) {
        return b.usesThisYear - a.usesThisYear;
      }
      if (a.feeling.sortOrder !== b.feeling.sortOrder) {
        return a.feeling.sortOrder - b.feeling.sortOrder;
      }
      return a.feeling.name.localeCompare(b.feeling.name);
    });

  return (
    <ul className="mt-4 max-w-md">
      {rows.map(({ feeling, usesThisYear: count }) => (
        <li
          key={feeling.id}
          className="flex items-center gap-3 border-b border-black/10 py-3 text-sm dark:border-white/10"
        >
          <span className="text-2xl leading-none" aria-hidden>
            {feeling.emoji}
          </span>
          <span className="font-medium capitalize text-foreground">
            {feeling.name}
          </span>
          <span className="ml-auto tabular-nums text-zinc-500">{count}</span>
        </li>
      ))}
    </ul>
  );
}