import { createHash, randomBytes } from "node:crypto";

export const PASSWORD_RESET_EXPIRY_MS = 60 * 60 * 1000;

export const MIN_PASSWORD_LENGTH = 8;

export function hashPasswordResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createPasswordResetToken(): {
  token: string;
  tokenHash: string;
} {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashPasswordResetToken(token) };
}