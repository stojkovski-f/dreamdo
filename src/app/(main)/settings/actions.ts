"use server";

import { UserKind } from "@/generated/prisma/enums";
import { requireUserForAction } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

const MIN_PASSWORD_LENGTH = 8;

export async function verifyCurrentPasswordAction(
  currentPassword: string,
): Promise<{ ok: boolean; error?: string }> {
  const user = await requireUserForAction();
  if (user.kind === UserKind.demo) {
    return { ok: false, error: "Password change is not available for demo accounts." };
  }

  const password = currentPassword.trim();
  if (!password) {
    return { ok: false, error: "Enter your current password." };
  }

  const row = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!row) {
    return { ok: false, error: "Account not found." };
  }

  const valid = await bcrypt.compare(password, row.passwordHash);
  if (!valid) {
    return { ok: false, error: "Current password is incorrect." };
  }

  return { ok: true };
}

export async function changePasswordAction(formData: FormData): Promise<{
  success?: boolean;
  error?: string;
}> {
  const user = await requireUserForAction();
  if (user.kind === UserKind.demo) {
    return { error: "Password change is not available for demo accounts." };
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "Fill in all password fields." };
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return {
      error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }

  if (newPassword !== confirmPassword) {
    return { error: "New passwords do not match." };
  }

  if (newPassword === currentPassword) {
    return { error: "Choose a password different from your current one." };
  }

  const row = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!row) {
    return { error: "Account not found." };
  }

  const valid = await bcrypt.compare(currentPassword, row.passwordHash);
  if (!valid) {
    return { error: "Current password is incorrect." };
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  revalidatePath("/settings");
  return { success: true };
}