import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth/session-edge";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const userId = await verifySessionToken(token);

  if (pathname === "/api/demo/start" || pathname === "/api/demo/end") {
    return NextResponse.next();
  }

  if (pathname === "/") {
    const viewLanding = request.nextUrl.searchParams.get("landing") === "1";
    if (userId && !viewLanding) {
      return NextResponse.redirect(new URL("/home", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/manifesto" || pathname.startsWith("/basics")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/christmas")) {
    return NextResponse.next();
  }

  if (
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/confirm-subscriber"
  ) {
    if (userId) {
      return NextResponse.redirect(new URL("/home", request.url));
    }
    return NextResponse.next();
  }

  if (!userId) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};