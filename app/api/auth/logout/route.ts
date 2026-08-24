import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export const runtime = "nodejs";

/** POST /api/auth/logout — clear the session cookie. */
export async function POST() {
  return clearSessionCookie(NextResponse.json({ ok: true }));
}
