import { NextResponse, type NextRequest } from "next/server";
import { getStreamingLinks } from "@/lib/jikan";

export const runtime = "nodejs";

/**
 * GET /api/streaming/[malId]
 * Cached proxy for Jikan's `/anime/{id}/streaming` endpoint so client cards
 * don't hit rate limits and responses are shared across visitors.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ malId: string }> },
) {
  const { malId: rawMalId } = await params;
  const malId = Number(rawMalId);
  if (!Number.isInteger(malId) || malId <= 0) {
    return NextResponse.json({ error: "malId must be a positive integer." }, { status: 400 });
  }

  try {
    const data = await getStreamingLinks(malId);
    return NextResponse.json({ data });
  } catch (error) {
    console.error(`Streaming lookup failed for malId=${malId}`, error);
    // Degrade gracefully — the UI falls back to platform search links.
    return NextResponse.json(
      { data: [], error: "Streaming info is unavailable right now." },
      { status: 502 },
    );
  }
}
