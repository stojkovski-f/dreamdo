import { ensureDefaultFeelings } from "@/lib/default-feelings";
import { prisma } from "@/lib/prisma";

export type FeelingOption = {
  id: string;
  name: string;
  emoji: string;
};

export async function loadFeelingOptions(): Promise<FeelingOption[]> {
  await ensureDefaultFeelings();
  return prisma.feeling.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, emoji: true },
  });
}