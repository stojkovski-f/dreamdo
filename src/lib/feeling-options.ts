import { ensureDefaultFeelings } from "@/lib/default-feelings";
import { prisma } from "@/lib/prisma";

/** Catalog-only options (objectives, etc.). */
export type FeelingOption = {
  id: string;
  name: string;
  emoji: string;
};

export type MilestoneFeelingOption = {
  value: string;
  name: string;
  emoji: string;
  group: "Built-in" | "Yours";
};

const CATALOG_PREFIX = "g:";
const USER_PREFIX = "u:";

export function catalogFeelingFormValue(id: string) {
  return `${CATALOG_PREFIX}${id}`;
}

export function userFeelingFormValue(id: string) {
  return `${USER_PREFIX}${id}`;
}

export function milestoneFeelingFormValue(milestone: {
  feelingId: string | null;
  userFeelingId: string | null;
}) {
  if (milestone.userFeelingId) {
    return userFeelingFormValue(milestone.userFeelingId);
  }
  if (milestone.feelingId) {
    return catalogFeelingFormValue(milestone.feelingId);
  }
  return "";
}

export function resolveMilestoneFeelingDisplay(milestone: {
  feeling: { name: string; emoji: string } | null;
  userFeeling: { name: string; emoji: string } | null;
}): { name: string; emoji: string } | null {
  const source = milestone.feeling ?? milestone.userFeeling;
  return source ? { name: source.name, emoji: source.emoji } : null;
}

export async function loadFeelingOptions(): Promise<FeelingOption[]> {
  await ensureDefaultFeelings();
  return prisma.feeling.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, emoji: true },
  });
}

export async function loadMilestoneFeelingOptions(
  userId: string,
): Promise<MilestoneFeelingOption[]> {
  await ensureDefaultFeelings();
  const [catalog, custom] = await Promise.all([
    prisma.feeling.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, emoji: true },
    }),
    prisma.userFeeling.findMany({
      where: { userId },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, emoji: true },
    }),
  ]);

  return [
    ...catalog.map((feeling) => ({
      value: catalogFeelingFormValue(feeling.id),
      name: feeling.name,
      emoji: feeling.emoji,
      group: "Built-in" as const,
    })),
    ...custom.map((feeling) => ({
      value: userFeelingFormValue(feeling.id),
      name: feeling.name,
      emoji: feeling.emoji,
      group: "Yours" as const,
    })),
  ];
}