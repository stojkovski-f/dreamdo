import { getAppBaseUrl } from "@/lib/app-url";
import { sendEmail } from "@/lib/email";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendChristmasGreetingEmail(input: {
  toEmail: string;
  toName: string;
  fromName: string;
  greetingUrl: string;
}) {
  const { toEmail, toName, fromName, greetingUrl } = input;
  const safeTo = escapeHtml(toName);
  const safeFrom = escapeHtml(fromName);
  const safeUrl = escapeHtml(greetingUrl);

  const subject = `You have received a Christmas greeting from ${fromName}`;

  const text = `Hi ${toName},

Someone has thought of you these Christmas holidays and sends best wishes.

Open your Christmas greeting from ${fromName}:
${greetingUrl}
`;

  const html = `<p>Hi ${safeTo},</p>
<p>Someone has thought of you these Christmas holidays and sends best wishes.</p>
<p><a href="${safeUrl}">Open your Christmas greeting</a> from ${safeFrom}.</p>`;

  await sendEmail({ to: toEmail, subject, text, html });
}