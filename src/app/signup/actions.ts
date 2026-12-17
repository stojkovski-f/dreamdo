"use server";

import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FEEDBACK_LENGTH = 2000;

function parseRating(formData: FormData): number | null {
  const raw = String(formData.get("rating") ?? "").trim();
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 5) return null;
  return value;
}

function parseFeedback(formData: FormData): string | null {
  const text = String(formData.get("feedback") ?? "").trim();
  if (!text) return null;
  return text.slice(0, MAX_FEEDBACK_LENGTH);
}

export async function subscribeReleaseAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const consent = formData.get("consent");
  const rating = parseRating(formData);
  const feedback = parseFeedback(formData);

  if (!email || !EMAIL_RE.test(email)) {
    redirect("/signup?error=invalid_email");
  }

  if (consent !== "on") {
    redirect("/signup?error=consent_required");
  }

  const existing = await prisma.releaseSubscriber.findUnique({
    where: { email },
    select: { id: true },
  });

  const feedbackFields = {
    ...(rating !== null ? { rating } : {}),
    ...(feedback !== null ? { feedback } : {}),
  };

  if (existing) {
    await prisma.releaseSubscriber.update({
      where: { email },
      data: {
        consentedAt: new Date(),
        ...feedbackFields,
      },
    });
    redirect("/signup?subscribed=1&updated=1");
  }

  await prisma.releaseSubscriber.create({
    data: {
      email,
      consentedAt: new Date(),
      rating,
      feedback,
    },
  });

  redirect("/signup?subscribed=1");
}