import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "dreamdo_session";

function sessionSecret() {
  return (
    process.env.AUTH_SECRET ?? "dreamdo-local-dev-secret-change-in-production"
  );
}

export function signSessionToken(userId: string) {
  const signature = createHmac("sha256", sessionSecret())
    .update(userId)
    .digest("base64url");
  return `${userId}.${signature}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot === -1) return null;
  const userId = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!userId || !signature) return null;

  const expected = createHmac("sha256", sessionSecret())
    .update(userId)
    .digest("base64url");

  try {
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }

  return userId;
}

export async function getSessionUserId() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(userId: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, signSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}