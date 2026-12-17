import { prisma } from "@/lib/prisma";

/** Shared catalog — seeded on deploy (Postgres migration) and ensured at runtime if missing. */
export const DEFAULT_FEELINGS = [
  { id: "feel_seed_loved", name: "loved", emoji: "❤️", sortOrder: 0 },
  { id: "feel_seed_connected", name: "connected", emoji: "🤝", sortOrder: 1 },
  { id: "feel_seed_safe", name: "safe", emoji: "🛡️", sortOrder: 2 },
  { id: "feel_seed_proud", name: "proud", emoji: "🏅", sortOrder: 3 },
  { id: "feel_seed_happy", name: "happy", emoji: "😊", sortOrder: 4 },
  { id: "feel_seed_lucky", name: "lucky", emoji: "🍀", sortOrder: 5 },
  { id: "feel_seed_supported", name: "supported", emoji: "🫂", sortOrder: 6 },
  { id: "feel_seed_healthy", name: "healthy", emoji: "💚", sortOrder: 7 },
  { id: "feel_seed_energetic", name: "energetic", emoji: "⚡", sortOrder: 8 },
  { id: "feel_seed_free", name: "free", emoji: "🕊️", sortOrder: 9 },
  { id: "feel_seed_hopeful", name: "hopeful", emoji: "🌈", sortOrder: 10 },
  { id: "feel_seed_creative", name: "creative", emoji: "🎨", sortOrder: 11 },
  { id: "feel_seed_smart", name: "smart", emoji: "🧠", sortOrder: 12 },
] as const;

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