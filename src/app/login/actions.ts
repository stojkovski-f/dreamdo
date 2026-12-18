"use server";

import {
  clearSessionCookie,
  getSessionUserId,
  setSessionCookie,
} from "@/lib/auth/session";
import { UserKind } from "@/generated/prisma/enums";
import { cleanupDemoSessionForMember } from "@/lib/cleanup-demo-leak";
import { removeMemberCopiesOfDemoSeedTemplate } from "@/lib/purge-user-data";
import {
  clearDemoUserCookie,
  resolveDemoUserIdForCleanup,
} from "@/lib/demo-user-cookie";
import {
  deleteOrphanedTasks,
  endDemoSession,
  endDemoSessionIfActive,
  purgeExpiredDemoUsers,
} from "@/lib/demo-session";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/login?error=missing");
  }

  const existingSessionUserId = await getSessionUserId();
  const demoUserId = await resolveDemoUserIdForCleanup(existingSessionUserId);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    redirect("/login?error=invalid");
  }

  if (user.kind === UserKind.member && demoUserId) {
    await cleanupDemoSessionForMember(user.id, demoUserId);
  } else {
    await endDemoSessionIfActive(existingSessionUserId);
  }
  await clearDemoUserCookie();
  if (user.kind === UserKind.member) {
    await removeMemberCopiesOfDemoSeedTemplate(user.id);
    await purgeExpiredDemoUsers(user.id);
  } else {
    await deleteOrphanedTasks();
  }

  await setSessionCookie(user.id);
  redirect("/home");
}

export async function logoutAction() {
  const userId = await getSessionUserId();
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { kind: true },
    });
    if (user?.kind === UserKind.demo) {
      await endDemoSession(userId);
      redirect("/");
    }
  }
  await clearSessionCookie();
  redirect("/login");
}