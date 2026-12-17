import { UserKind } from "@/generated/prisma/enums";
import { clearSessionCookie } from "@/lib/auth/session";
import { demoExpiresAt } from "@/lib/demo-config";
import { seedDemoUser } from "@/lib/demo-seed";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

function demoSlug() {
  return randomBytes(4).toString("hex");
}

/** Tasks left with no project after old deletes — must not attach to another user. */
export async function deleteOrphanedTasks() {
  await prisma.task.deleteMany({ where: { projectId: null } });
}

/** Removes orphaned demo users past `expiresAt` (e.g. tab closed before cleanup). */
export async function purgeExpiredDemoUsers() {
  await prisma.user.deleteMany({
    where: {
      kind: UserKind.demo,
      expiresAt: { lte: new Date() },
    },
  });
  await deleteOrphanedTasks();
}

export async function createDemoUserSession() {
  await deleteOrphanedTasks();

  const slug = demoSlug();
  const email = `demo_user_${slug}@dreamdo.demo`;
  const passwordHash = await bcrypt.hash(randomBytes(16).toString("hex"), 10);
  const expiresAt = demoExpiresAt();

  const user = await prisma.user.create({
    data: {
      kind: UserKind.demo,
      name: "Demo",
      email,
      passwordHash,
      expiresAt,
    },
  });

  await seedDemoUser(user.id);

  return { userId: user.id, expiresAt };
}

export async function endDemoSession(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { kind: true },
  });
  await clearSessionCookie();
  if (user?.kind === UserKind.demo) {
    await prisma.user.delete({ where: { id: userId } });
    await deleteOrphanedTasks();
  }
}

/** Deletes the user row when the session is a demo (e.g. before starting a new demo). */
export async function endDemoSessionIfActive(userId: string | null) {
  if (!userId) return;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { kind: true },
  });
  if (user?.kind !== UserKind.demo) return;
  await prisma.user.delete({ where: { id: userId } });
  await deleteOrphanedTasks();
}

export async function isDemoUserExpired(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { kind: true, expiresAt: true },
  });
  if (!user || user.kind !== UserKind.demo || !user.expiresAt) return false;
  return user.expiresAt.getTime() <= Date.now();
}

export async function ensureActiveDemoUser(userId: string) {
  if (!(await isDemoUserExpired(userId))) return false;
  await endDemoSession(userId);
  return true;
}