import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

import { adminAuthConfig, verifyAdminSessionToken } from "@/lib/auth-core";
import { getGoogleAuthUrl, isGoogleCalendarEnabled } from "@/lib/google-calendar";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const token = request.cookies.get(adminAuthConfig.SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token ?? null);
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", url));
  }

  if (!isGoogleCalendarEnabled()) {
    return NextResponse.redirect(new URL("/admin/planning?calendar=disabled", url));
  }

  try {
    const state = randomUUID();
    const authUrl = getGoogleAuthUrl(state);
    const response = NextResponse.redirect(authUrl);
    response.cookies.set("ff_google_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 10 * 60
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/admin/planning?calendar=not-configured", url));
  }
}
