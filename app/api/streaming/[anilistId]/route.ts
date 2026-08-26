import { NextResponse, type NextRequest } from "next/server";
import { getStreamingLinks } from "@/lib/anilist";

export const runtime = "nodejs";

/**
 * GET /api/streaming/[anilistId]
 * Cached proxy for AniList's streaming episodes so client cards
 * don't hit rate limits and responses are shared across visitors.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ anilistId: string }> },
) {
  const { anilistId: rawAnilistId } = await params;
  const anilistId = Number(rawAnilistId);
  if (!Number.isInteger(anilistId) || anilistId <= 0) {
    return NextResponse.json({ error: "anilistId must be a positive integer." }, { status: 400 });
  }

  try {
    const data = await getStreamingLinks(anilistId);
    return NextResponse.json({ data });
  } catch (error) {
    console.error(`Streaming lookup failed for anilistId=${anilistId}`, error);
    return NextResponse.json(
      { data: [], error: "Streaming info is unavailable right now." },
      { status: 502 },
    );
  }
}
