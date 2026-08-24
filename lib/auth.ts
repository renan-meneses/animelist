import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import prisma from "./prisma";
import {
  AUTH_COOKIE,
  sessionCookieOptions,
  signSessionToken,
  verifySessionToken,
} from "./jwt";
import type { SessionUser } from "./types";

/**
 * Server-side session helpers (Node.js runtime — safe to use Prisma here).
 */

/** Reads the JWT cookie and resolves the full user, or null when anonymous. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true },
  });
  return user ?? null;
}

/** Signs a session JWT and attaches it to the response as an HttpOnly cookie. */
export async function applySessionCookie<T>(
  response: NextResponse<T>,
  user: { id: string; email: string },
): Promise<NextResponse<T>> {
  const token = await signSessionToken({ sub: user.id, email: user.email });
  response.cookies.set(AUTH_COOKIE, token, sessionCookieOptions);
  return response;
}

/** Clears the session cookie. */
export function clearSessionCookie<T>(response: NextResponse<T>): NextResponse<T> {
  response.cookies.set(AUTH_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
