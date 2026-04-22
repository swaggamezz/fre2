import { NextRequest, NextResponse } from "next/server";

import { exchangeGoogleCode, isGoogleCalendarEnabled } from "@/lib/google-calendar";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;

  if (!isGoogleCalendarEnabled()) {
    return NextResponse.redirect(new URL("/admin/planning?calendar=disabled", url));
  }

  const state = url.searchParams.get("state");
  const cookieState = request.cookies.get("ff_google_oauth_state")?.value;
  if (!state || !cookieState || state !== cookieState) {
    const response = NextResponse.redirect(new URL("/admin/planning?calendar=state-mismatch", url));
    response.cookies.delete("ff_google_oauth_state");
    return response;
  }

  const code = url.searchParams.get("code");
  if (!code) {
    const response = NextResponse.redirect(new URL("/admin/planning?calendar=error", url));
    response.cookies.delete("ff_google_oauth_state");
    return response;
  }

  try {
    await exchangeGoogleCode(code);
    const response = NextResponse.redirect(new URL("/admin/planning?calendar=connected", url));
    response.cookies.delete("ff_google_oauth_state");
    return response;
  } catch {
    const response = NextResponse.redirect(new URL("/admin/planning?calendar=error", url));
    response.cookies.delete("ff_google_oauth_state");
    return response;
  }
}
