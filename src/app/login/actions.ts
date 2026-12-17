"use server";

import {
  clearSessionCookie,
  getSessionUserId,
  setSessionCookie,
} from "@/lib/auth/session";
import { UserKind } from "@/generated/prisma/enums";
import { endDemoSession } from "@/lib/demo-session";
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

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    redirect("/login?error=invalid");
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