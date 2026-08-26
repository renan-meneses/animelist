import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { readJsonBody } from "@/lib/validators";
import { isWeekday, type FavoriteDTO } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SELECT_FIELDS = {
  anilistId: true,
  title: true,
  imageUrl: true,
  url: true,
  type: true,
  episodes: true,
  score: true,
  broadcastDay: true,
  broadcastTime: true,
} as const;

/** Defense-in-depth: middleware guarantees this header, but never trust blindly. */
function requireUserId(request: NextRequest): string | null {
  return request.headers.get("x-user-id");
}

function sanitizeOptionalString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

function sanitizeHttpUrl(value: unknown): string | null {
  const candidate = sanitizeOptionalString(value, 2048);
  if (!candidate || !/^https:\/\/[\w.-]+/.test(candidate)) return null;
  return candidate;
}

/** GET /api/favorites — list the session user's favorites (newest first). */
export async function GET(request: NextRequest) {
  const userId = requireUserId(request);
  if (!userId) return unauthorized();
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: SELECT_FIELDS,
  });
  return NextResponse.json({ data: favorites satisfies FavoriteDTO[] });
}

interface FavoritePayload {
  anilistId?: unknown;
  title?: unknown;
  imageUrl?: unknown;
  url?: unknown;
  type?: unknown;
  episodes?: unknown;
  score?: unknown;
  broadcastDay?: unknown;
  broadcastTime?: unknown;
}

/**
 * POST /api/favorites — add an anime to the user's favorites.
 * Body is a denormalized snapshot of the AnimeCard data.
 */
export async function POST(request: NextRequest) {
  const userId = requireUserId(request);
  if (!userId) return unauthorized();
  const body = await readJsonBody<FavoritePayload>(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const errors: Record<string, string> = {};
  const anilistId =
    typeof body.anilistId === "number" && Number.isInteger(body.anilistId) && body.anilistId > 0
      ? body.anilistId
      : null;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!anilistId) errors.anilistId = "A positive integer anilistId is required.";
  if (!title || title.length > 256) errors.title = "A title (max 256 chars) is required.";

  const broadcastDayRaw = sanitizeOptionalString(body.broadcastDay, 16)?.toLowerCase() ?? null;
  const broadcastDay = broadcastDayRaw && isWeekday(broadcastDayRaw) ? broadcastDayRaw : null;

  const broadcastTime = sanitizeOptionalString(body.broadcastTime, 5);
  if (broadcastTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(broadcastTime)) {
    errors.broadcastTime = "broadcastTime must be HH:MM.";
  }

  const episodes =
    typeof body.episodes === "number" && Number.isInteger(body.episodes) && body.episodes >= 0
      ? body.episodes
      : null;
  const score =
    typeof body.score === "number" && body.score >= 0 && body.score <= 10
      ? Math.round(body.score * 100) / 100
      : null;

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Validation failed.", fields: errors }, { status: 400 });
  }

  const favorite = await prisma.favorite.upsert({
    where: { userId_anilistId: { userId, anilistId: anilistId! } },
    update: {},
    create: {
      userId,
      anilistId: anilistId!,
      title,
      imageUrl: sanitizeHttpUrl(body.imageUrl),
      url: sanitizeHttpUrl(body.url),
      type: sanitizeOptionalString(body.type, 24),
      episodes,
      score,
      broadcastDay,
      broadcastTime,
    },
    select: SELECT_FIELDS,
  });

  return NextResponse.json({ data: favorite }, { status: 201 });
}

function unauthorized() {
  return NextResponse.json({ error: "Authentication required." }, { status: 401 });
}
