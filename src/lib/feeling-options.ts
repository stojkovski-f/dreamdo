import { prisma } from "@/lib/prisma";

export type FeelingOption = {
  id: string;
  name: string;
  emoji: string;
};

export async function loadFeelingOptions(): Promise<FeelingOption[]> {
  return prisma.feeling.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, emoji: true },
  });
}