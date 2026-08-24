import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/jwt";

/**
 * Edge-middleware guarding the favorites API.
 * Verifies the session JWT before any favorites route handler runs and
 * forwards the authenticated user id via the `x-user-id` header.
 */
export async function middleware(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  const response = NextResponse.next();
  response.headers.set("x-user-id", session.sub);
  return response;
}

export const config = {
  matcher: ["/api/favorites/:path*"],
};
