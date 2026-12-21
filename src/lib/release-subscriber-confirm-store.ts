import { sendSubscriberConfirmationEmail } from "@/lib/release-subscriber-email";
import {
  createSubscriberConfirmationToken,
  SUBSCRIBER_CONFIRMATION_EXPIRY_MS,
} from "@/lib/subscriber-confirmation";
import { prisma } from "@/lib/prisma";

export async function releaseSubscriberConfirmationEmailForRecord(
  subscriberId: string,
) {
  const { token, tokenHash } = createSubscriberConfirmationToken();
  const expiresAt = new Date(Date.now() + SUBSCRIBER_CONFIRMATION_EXPIRY_MS);

  const subscriber = await prisma.releaseSubscriber.update({
    where: { id: subscriberId },
    data: {
      confirmationTokenHash: tokenHash,
      confirmationExpiresAt: expiresAt,
    },
    select: { email: true },
  });

  await sendSubscriberConfirmationEmail(subscriber.email, token);
}