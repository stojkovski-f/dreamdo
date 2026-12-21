import {
  hashSubscriberConfirmationToken,
} from "@/lib/subscriber-confirmation";
import { notifyReleaseSubscriberConfirmedIfEligible } from "@/lib/release-subscriber-notify";
import { prisma } from "@/lib/prisma";

export type ConfirmSubscriberResult = "success" | "expired";

export async function confirmReleaseSubscriberByToken(
  token: string,
): Promise<ConfirmSubscriberResult> {
  const tokenHash = hashSubscriberConfirmationToken(token);
  const subscriber = await prisma.releaseSubscriber.findFirst({
    where: { confirmationTokenHash: tokenHash },
    select: {
      id: true,
      confirmationExpiresAt: true,
      confirmedAt: true,
    },
  });

  if (!subscriber) {
    return "expired";
  }

  const expired =
    !subscriber.confirmationExpiresAt ||
    subscriber.confirmationExpiresAt.getTime() < Date.now();

  if (expired && !subscriber.confirmedAt) {
    return "expired";
  }

  const newlyConfirmed = !subscriber.confirmedAt;

  await prisma.releaseSubscriber.update({
    where: { id: subscriber.id },
    data: {
      confirmedAt: subscriber.confirmedAt ?? new Date(),
      confirmationTokenHash: null,
      confirmationExpiresAt: null,
    },
  });

  if (newlyConfirmed) {
    await notifyReleaseSubscriberConfirmedIfEligible();
  }

  return "success";
}