import type { AnimeSummary, BroadcastInfo, StreamingLink, Weekday } from "./types";

/**
 * Thin typed wrapper around the open Jikan API v4 (unofficial MyAnimeList API).
 * Docs: https://docs.api.jikan.moe/
 *
 * All fetches go through the Next.js Data Cache so repeated requests within
 * the revalidation window never leave the server.
 */

const JIKAN_BASE_URL = "https://api.jikan.moe/v4";

interface JikanImages {
  jpg?: { image_url?: string; small_image_url?: string; large_image_url?: string };
  webp?: { image_url?: string; small_image_url?: string; large_image_url?: string };
}

interface JikanBroadcast {
  day?: string | null;
  time?: string | null;
  timezone?: string | null;
  string?: string | null;
}

/** Subset of the anime resource we care about. */
export interface JikanAnime {
  mal_id: number;
  url?: string;
  images?: JikanImages;
  title?: string;
  title_english?: string | null;
  type?: string | null;
  episodes?: number | null;
  score?: number | null;
  members?: number | null;
  season?: string | null;
  year?: number | null;
  broadcast?: JikanBroadcast | null;
}

interface JikanPaginated<T> {
  data: T[];
  pagination?: {
    has_next_page: boolean;
    items?: { count: number; total: number; per_page: number };
  };
}

async function jikanFetch<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  revalidateSeconds = 600,
): Promise<T> {
  const url = new URL(path, `${JIKAN_BASE_URL}/`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    // Next.js Data Cache — keeps us well inside Jikan's rate limits.
    next: { revalidate: revalidateSeconds },
  });

  if (!response.ok) {
    throw new Error(`Jikan request failed (${response.status}) for ${path}`);
  }
  return (await response.json()) as T;
}

function normalizeAnime(anime: JikanAnime): AnimeSummary {
  const broadcast: BroadcastInfo = {
    day: anime.broadcast?.day?.toLowerCase() ?? null,
    time: anime.broadcast?.time ?? null,
    string: anime.broadcast?.string ?? null,
  };

  return {
    malId: anime.mal_id,
    title: anime.title_english?.trim() || anime.title?.trim() || `Anime #${anime.mal_id}`,
    imageUrl:
      anime.images?.webp?.large_image_url ??
      anime.images?.jpg?.large_image_url ??
      anime.images?.jpg?.image_url ??
      "",
    url: anime.url ?? `https://myanimelist.net/anime/${anime.mal_id}`,
    type: anime.type ?? null,
    episodes: anime.episodes ?? null,
    score: anime.score ?? null,
    broadcast,
  };
}

/**
 * Weekly airing schedule. Jikan expects plural weekday filters
 * (e.g. `filter=mondays`).
 */
export async function getWeeklySchedule(
  day: Weekday,
  options: { limit?: number; sfw?: boolean } = {},
): Promise<AnimeSummary[]> {
  const { limit = 24, sfw = true } = options;
  const payload = await jikanFetch<JikanPaginated<JikanAnime>>("/schedules", {
    filter: `${day}s`,
    sfw,
    limit,
  });
  return payload.data.map(normalizeAnime);
}

/** Full list of currently airing seasonal anime. */
export async function getCurrentSeason(
  options: { limit?: number; sfw?: boolean } = {},
): Promise<AnimeSummary[]> {
  const { limit = 24, sfw = true } = options;
  const payload = await jikanFetch<JikanPaginated<JikanAnime>>("/seasons/now", {
    sfw,
    limit,
  });
  return payload.data.filter((a) => a.type === "TV").map(normalizeAnime);
}

/** Official streaming platforms for a single anime (Crunchyroll, Netflix, …). */
export async function getStreamingLinks(
  malId: number,
): Promise<StreamingLink[]> {
  const payload = await jikanFetch<{ data: StreamingLink[] }>(
    `/anime/${malId}/streaming`,
    {},
    3600,
  );
  return payload.data ?? [];
}

/** Current weekday in Asia/Tokyo — MAL's reference timezone. */
export function currentJstWeekday(): Weekday {
  const longDay = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "Asia/Tokyo",
  }).format(new Date());
  return longDay.toLowerCase() as Weekday;
}
