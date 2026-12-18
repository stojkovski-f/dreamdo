"use server";

import { UserKind } from "@/generated/prisma/enums";
import { getAppBaseUrl } from "@/lib/app-url";
import { sendEmail } from "@/lib/email";
import {
  createPasswordResetToken,
  PASSWORD_RESET_EXPIRY_MS,
} from "@/lib/password-reset";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function requestPasswordResetAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email) {
    redirect("/forgot-password?error=missing");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, kind: true, name: true },
  });

  if (user?.kind === UserKind.member) {
    const { token, tokenHash } = createPasswordResetToken();
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_EXPIRY_MS);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: expiresAt,
      },
    });

    const resetUrl = `${getAppBaseUrl()}/reset-password?token=${encodeURIComponent(token)}`;

    try {
      await sendEmail({
        to: email,
        subject: "Reset your Dreamdo password",
        text: `Hi ${user.name},\n\nReset your password using this link (valid for 1 hour):\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.\n`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p><a href="${escapeHtml(resetUrl)}">Reset your password</a> (link valid for 1 hour).</p><p>If you did not request this, you can ignore this email.</p>`,
      });
    } catch (error) {
      console.error("Password reset email failed", error);
      redirect("/forgot-password?error=send");
    }
  }

  redirect("/forgot-password?sent=1");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}