import {
  createDemoUserSession,
  purgeExpiredDemoUsers,
} from "@/lib/demo-session";
import { isDemoProvisioningEnabled } from "@/lib/demo-env";
import { signSessionToken, SESSION_COOKIE } from "@/lib/auth/session";
import { NextResponse } from "next/server";

export async function POST() {
  if (!isDemoProvisioningEnabled()) {
    return NextResponse.json(
      {
        message:
          "Demo provisioning is disabled. Set DEMO_PROVISIONING=true and NEXT_PUBLIC_DEMO_PROVISIONING=true.",
      },
      { status: 503 },
    );
  }

  await purgeExpiredDemoUsers();
  const { userId, expiresAt } = await createDemoUserSession();

  const response = NextResponse.json({
    ok: true,
    expiresAt: expiresAt.toISOString(),
  });

  const maxAge = Math.max(
    0,
    Math.floor((expiresAt.getTime() - Date.now()) / 1000),
  );

  response.cookies.set(SESSION_COOKIE, signSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });

  return response;
}