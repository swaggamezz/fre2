import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { importPortfolioFromFile } from "@/lib/import";
import { verifySessionToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  const token = cookies().get("ff_admin_session")?.value;
  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Niet geautoriseerd" }, { status: 401 });
  }

  const result = await importPortfolioFromFile();
  return NextResponse.json(result);
}

