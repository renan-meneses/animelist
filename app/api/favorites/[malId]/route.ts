import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * DELETE /api/favorites/[malId] — remove one anime from the session user's
 * favorites. Idempotent: removing a non-favorited anime is still 200.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ malId: string }> },
) {
  const userId = request.headers.get("x-user-id");
  if (!userId) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { malId: rawMalId } = await params;
  const malId = Number(rawMalId);
  if (!Number.isInteger(malId) || malId <= 0) {
    return NextResponse.json({ error: "malId must be a positive integer." }, { status: 400 });
  }

  const result = await prisma.favorite.deleteMany({
    where: { userId, malId },
  });

  return NextResponse.json({ ok: true, removed: result.count });
}
