import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * DELETE /api/favorites/[anilistId] — remove one anime from the session user's
 * favorites. Idempotent: removing a non-favorited anime is still 200.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ anilistId: string }> },
) {
  const userId = request.headers.get("x-user-id");
  if (!userId) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { anilistId: rawAnilistId } = await params;
  const anilistId = Number(rawAnilistId);
  if (!Number.isInteger(anilistId) || anilistId <= 0) {
    return NextResponse.json({ error: "anilistId must be a positive integer." }, { status: 400 });
  }

  const result = await prisma.favorite.deleteMany({
    where: { userId, anilistId },
  });

  return NextResponse.json({ ok: true, removed: result.count });
}
