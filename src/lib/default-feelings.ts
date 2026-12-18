import { DEFAULT_FEELINGS } from "@/lib/default-feelings-data";
import { prisma } from "@/lib/prisma";

export { DEFAULT_FEELINGS };

let ensurePromise: Promise<void> | null = null;

export async function ensureDefaultFeelings() {
  if (!ensurePromise) {
    ensurePromise = (async () => {
      for (const feeling of DEFAULT_FEELINGS) {
        await prisma.feeling.upsert({
          where: { name: feeling.name },
          create: {
            id: feeling.id,
            name: feeling.name,
            emoji: feeling.emoji,
            sortOrder: feeling.sortOrder,
          },
          update: {
            emoji: feeling.emoji,
            sortOrder: feeling.sortOrder,
          },
        });
      }
    })().catch((error) => {
      ensurePromise = null;
      throw error;
    });
  }
  await ensurePromise;
}