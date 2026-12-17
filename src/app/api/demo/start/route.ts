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

  try {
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
  } catch (error) {
    console.error("[demo/start]", error);
    const detail =
      error instanceof Error ? error.message : "Unknown database error";
    const isSchema =
      /does not exist|relation|no such table|P2021|P1001|P1017/i.test(detail);
    return NextResponse.json(
      {
        message: isSchema
          ? "Database schema is missing. Redeploy with build command npm run build:vercel so migrations run."
          : "Demo could not start. Check database connection (use DATABASE_URL_POOLED on Vercel).",
        detail:
          process.env.NODE_ENV === "production" ? undefined : detail,
      },
      { status: 500 },
    );
  }
}