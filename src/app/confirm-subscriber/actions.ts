"use server";

import { releaseSubscriberConfirmationEmailForRecord } from "@/lib/release-subscriber-confirm-store";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function resendSubscriberConfirmationAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email || !EMAIL_RE.test(email)) {
    redirect("/confirm-subscriber?expired=1&error=invalid_email");
  }

  const subscriber = await prisma.releaseSubscriber.findUnique({
    where: { email },
    select: { id: true, confirmedAt: true },
  });

  if (!subscriber) {
    redirect(
      `/confirm-subscriber?expired=1&unknown=1&email=${encodeURIComponent(email)}`,
    );
  }

  if (subscriber.confirmedAt) {
    redirect("/confirm-subscriber?already_confirmed=1");
  }

  try {
    await releaseSubscriberConfirmationEmailForRecord(subscriber.id);
  } catch (error) {
    console.error("Subscriber confirmation resend failed", error);
    redirect("/confirm-subscriber?expired=1&error=send");
  }

  redirect("/confirm-subscriber?expired=1&resent=1");
}