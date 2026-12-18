import { UserFeelingsPanel } from "@/components/UserFeelingsPanel";
import { UserFeelingsRows } from "@/components/UserFeelingsRows";
import { requireUser } from "@/lib/auth/require-user";
import { FEELING_EMOJI_SECTIONS } from "@/lib/feeling-emoji-options";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function UserFeelingsList() {
  await connection();
  const user = await requireUser();

  const feelings = await prisma.userFeeling.findMany({
    where: { userId: user.id },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, emoji: true },
  });

  return (
    <div>
      <UserFeelingsPanel emojiSections={FEELING_EMOJI_SECTIONS} />
      <UserFeelingsRows feelings={feelings} />
    </div>
  );
}