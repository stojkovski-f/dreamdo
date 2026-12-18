import { Resend, type CreateEmailOptions } from "resend";

const DEFAULT_FROM = "Dreamdo <noreply@dreamdo.today>";

function getResendApiKey(): string {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "RESEND_API_KEY is not set. Add it to .env locally and to Vercel environment variables for production.",
    );
  }
  return key;
}

export function getEmailFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

let resendSingleton: Resend | null = null;

function getResendClient(): Resend {
  if (!resendSingleton) {
    resendSingleton = new Resend(getResendApiKey());
  }
  return resendSingleton;
}

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
};

/**
 * Send email via Resend. Server-only (API routes, server actions, loaders).
 */
export async function sendEmail(input: SendEmailInput) {
  const { to, subject, html, text, replyTo } = input;

  const from = getEmailFromAddress();
  let payload: CreateEmailOptions;

  if (html !== undefined) {
    payload = {
      from,
      to,
      subject,
      html,
      ...(text !== undefined ? { text } : {}),
      ...(replyTo !== undefined ? { replyTo } : {}),
    };
  } else if (text !== undefined) {
    payload = {
      from,
      to,
      subject,
      text,
      ...(replyTo !== undefined ? { replyTo } : {}),
    };
  } else {
    throw new Error("sendEmail requires html or text");
  }

  const { data, error } = await getResendClient().emails.send(payload);

  if (error) {
    throw new Error(error.message);
  }

  return data;
}