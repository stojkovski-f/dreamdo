"use server";

import { isEmailConfigured } from "@/lib/email";
import { releaseSubscriberConfirmationEmailForRecord } from "@/lib/release-subscriber-confirm-store";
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

  if (!isEmailConfigured()) {
    redirect("/signup?error=email_not_configured");
  }

  const existing = await prisma.releaseSubscriber.findUnique({
    where: { email },
    select: { id: true, confirmedAt: true },
  });

  const feedbackFields = {
    ...(rating !== null ? { rating } : {}),
    ...(feedback !== null ? { feedback } : {}),
  };
  const submittedFeedback = rating !== null || feedback !== null;
  const feedbackQuery = submittedFeedback ? "&feedback=1" : "";

  let subscriberId: string;

  if (existing) {
    const updated = await prisma.releaseSubscriber.update({
      where: { email },
      data: {
        consentedAt: new Date(),
        ...feedbackFields,
      },
      select: { id: true, confirmedAt: true },
    });
    subscriberId = updated.id;

    if (updated.confirmedAt) {
      redirect(
        `/signup?subscribed=1&updated=1&confirmed=1${feedbackQuery}`,
      );
    }
  } else {
    const created = await prisma.releaseSubscriber.create({
      data: {
        email,
        consentedAt: new Date(),
        rating,
        feedback,
      },
      select: { id: true },
    });
    subscriberId = created.id;
  }

  try {
    await releaseSubscriberConfirmationEmailForRecord(subscriberId);
  } catch (error) {
    console.error("Subscriber confirmation email failed", error);
    redirect("/signup?error=send");
  }

  redirect(`/signup?confirm_sent=1${feedbackQuery}`);
}