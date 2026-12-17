import { DemoSessionBanner } from "@/components/DemoSessionBanner";
import { UserKind } from "@/generated/prisma/enums";
import { getSessionUserId } from "@/lib/auth/session";
import { ensureActiveDemoUser } from "@/lib/demo-session";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";
import { redirect } from "next/navigation";

export async function DemoSessionBannerSlot() {
  await connection();
  const userId = await getSessionUserId();
  if (!userId) return null;

  if (await ensureActiveDemoUser(userId)) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { kind: true, expiresAt: true },
  });

  if (user?.kind !== UserKind.demo || !user.expiresAt) return null;

  return <DemoSessionBanner expiresAtIso={user.expiresAt.toISOString()} />;
}