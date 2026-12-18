import { UserKind } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export const DEMO_USER_COOKIE = "dreamdo_demo_user";

export async function setDemoUserCookie(demoUserId: string, maxAgeSeconds: number) {
  const store = await cookies();
  store.set(DEMO_USER_COOKIE, demoUserId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function getDemoUserCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(DEMO_USER_COOKIE)?.value ?? null;
}

export async function clearDemoUserCookie() {
  const store = await cookies();
  store.delete(DEMO_USER_COOKIE);
}

/** Demo user id from session (if demo) or from {@link DEMO_USER_COOKIE}. */
export async function resolveDemoUserIdForCleanup(
  sessionUserId: string | null,
): Promise<string | null> {
  if (sessionUserId) {
    const sessionUser = await prisma.user.findUnique({
      where: { id: sessionUserId },
      select: { kind: true },
    });
    if (sessionUser?.kind === UserKind.demo) return sessionUserId;
  }

  const fromCookie = await getDemoUserCookie();
  if (!fromCookie) return null;

  const cookieUser = await prisma.user.findUnique({
    where: { id: fromCookie },
    select: { kind: true },
  });
  if (cookieUser?.kind === UserKind.demo) return fromCookie;

  return null;
}