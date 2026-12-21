import { isEmailConfigured, sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const MAX_SUBSCRIBERS_FOR_NOTIFY = 30;

function getNotifyEmail(): string | null {
  const email = process.env.APP_OWNER_NOTIFY_EMAIL?.trim().toLowerCase();
  return email || null;
}

/** After a new confirmation; does not throw (logs on failure). */
export async function notifyReleaseSubscriberConfirmedIfEligible() {
  const to = getNotifyEmail();
  if (!to || !isEmailConfigured()) {
    return;
  }

  const total = await prisma.releaseSubscriber.count();
  if (total >= MAX_SUBSCRIBERS_FOR_NOTIFY) {
    return;
  }

  const subject = "New Release Subscriber confirmed";
  const text = `New Release Subscriber confirmed. Currently ${total} subscribers in total.`;
  const html = `<p>New Release Subscriber confirmed. Currently <strong>${total}</strong> subscribers in total.</p>`;

  try {
    await sendEmail({ to, subject, text, html });
  } catch (error) {
    console.error("Release subscriber notify email failed", error);
  }
}