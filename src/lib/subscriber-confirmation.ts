import { createHash, randomBytes } from "node:crypto";

export const SUBSCRIBER_CONFIRMATION_EXPIRY_MS = 6 * 60 * 60 * 1000;

export function hashSubscriberConfirmationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createSubscriberConfirmationToken(): {
  token: string;
  tokenHash: string;
} {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashSubscriberConfirmationToken(token) };
}