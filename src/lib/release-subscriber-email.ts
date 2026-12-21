import { getAppBaseUrl } from "@/lib/app-url";
import { sendEmail } from "@/lib/email";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendSubscriberConfirmationEmail(
  email: string,
  token: string,
) {
  const confirmUrl = `${getAppBaseUrl()}/confirm-subscriber?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: email,
    subject: "Confirm your Dreamdo subscriber email",
    text: `Thanks for signing up for Dreamdo updates!\n\nConfirm your email (link valid for 6 hours):\n\n${confirmUrl}\n\nIf you did not subscribe, you can ignore this email.\n`,
    html: `<p>Thanks for signing up for Dreamdo updates!</p><p><a href="${escapeHtml(confirmUrl)}">Confirm your email</a> (link valid for 6 hours).</p><p>If you did not subscribe, you can ignore this email.</p>`,
  });
}