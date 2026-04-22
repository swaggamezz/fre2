import { NextResponse } from "next/server";

import { adminAuthConfig, verifyAdminSessionToken } from "@/lib/auth-core";
import { exportInquiriesCsv } from "@/lib/inquiries";

const readSessionCookie = (cookieHeader: string | null) => {
  if (!cookieHeader) {
    return null;
  }

  const match = cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${adminAuthConfig.SESSION_COOKIE}=`));

  if (!match) {
    return null;
  }

  return decodeURIComponent(match.substring(match.indexOf("=") + 1));
};

export async function GET(request: Request) {
  const token = readSessionCookie(request.headers.get("cookie"));
  const session = await verifyAdminSessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Niet geautoriseerd" }, { status: 401 });
  }

  const csv = await exportInquiriesCsv();
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=fern-fashion-aanvragen.csv"
    }
  });
}
