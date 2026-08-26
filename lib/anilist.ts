import type { AnimeSummary, BroadcastInfo, StreamingLink, Weekday } from "./types";

/**
 * Typed wrapper around the AniList GraphQL API (https://graphql.anilist.co).
 * All fetches go through the Next.js Data Cache so repeated requests within
 * the revalidation window never leave the server.
 */

const ANILIST_GRAPHQL_URL = "https://graphql.anilist.co";

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

interface AnilistResponse<T> {
  data: T;
  errors?: { message: string }[];
}

interface AnilistMedia {
  id: number;
  title: { romaji: string | null; english: string | null; native: string | null };
  coverImage?: { large: string | null; medium: string | null } | null;
  bannerImage?: string | null;
  siteUrl: string | null;
  format: string | null;
  episodes: number | null;
  averageScore: number | null;
  nextAiringEpisode?: { airingAt: number } | null;
  airingSchedule?: {
    nodes: { airingAt: number; timeUntilAiring: number }[];
  } | null;
  streamingEpisodes?: {
    title: string | null;
    thumbnail: string | null;
    site: string | null;
    url: string | null;
  }[] | null;
}

interface SchedulePage {
  Page: {
    mediaList: {
      media: AnilistMedia;
      nextAiringEpisode: {
        airingAt: number;
        episode: number;
        timeUntilAiring: number;
      } | null;
    }[];
  };
}

interface MediaById {
  Media: AnilistMedia;
}

async function anilistFetch<T>(
  query: string,
  variables: Record<string, unknown>,
  revalidateSeconds = 600,
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const response = await fetch(ANILIST_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables }),
      next: { revalidate: revalidateSeconds },
    });

    if (response.ok) {
      const json = (await response.json()) as AnilistResponse<T>;
      if (json.errors?.length) {
        throw new Error(`AniList GraphQL error: ${json.errors[0].message}`);
      }
      return json.data;
    }

    lastError = new Error(
      `AniList request failed (${response.status})`,
    );

    if (!RETRYABLE_STATUS.has(response.status) || attempt === MAX_RETRIES) {
      throw lastError;
    }

    const retryAfter = response.headers.get("retry-after");
    const waitMs = retryAfter
      ? parseInt(retryAfter, 10) * 1000
      : RETRY_DELAY_MS * 2 ** attempt;
    await delay(waitMs);
  }

  throw lastError;
}

const SCHEDULE_BY_DAY_QUERY = `
  query ($coverImageSize: Int) {
    Page(perPage: 50) {
      mediaList(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) {
        media {
          id
          title { romaji english native }
          coverImage { large medium }
          bannerImage
          siteUrl
          format
          episodes
          averageScore
          nextAiringEpisode { airingAt }
          airingSchedule(notYetAired: true, page: 1, perPage: 10) {
            nodes { airingAt timeUntilAiring }
          }
          streamingEpisodes { title thumbnail site url }
        }
      }
    }
  }
`;

/** Extract broadcast day from AniList air timestamps. */
function extractBroadcastDay(airingAt: number): string {
  const date = new Date(airingAt * 1000);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "Asia/Tokyo",
  })
    .format(date)
    .toLowerCase();
}

/** Extract broadcast time (HH:MM) from AniList air timestamp in JST. */
function extractBroadcastTime(airingAt: number): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tokyo",
  }).format(new Date(airingAt * 1000));
}

function normalizeMedia(media: AnilistMedia): AnimeSummary {
  const nextAiringAt = media.nextAiringEpisode?.airingAt ?? media.airingSchedule?.nodes[0]?.airingAt;

  const broadcast: BroadcastInfo = {
    day: nextAiringAt ? extractBroadcastDay(nextAiringAt) : null,
    time: nextAiringAt ? extractBroadcastTime(nextAiringAt) : null,
    string: null,
  };

  return {
    anilistId: media.id,
    title: media.title.english?.trim() || media.title.romaji?.trim() || `Anime #${media.id}`,
    imageUrl:
      media.coverImage?.large ??
      media.coverImage?.medium ??
      "",
    url: media.siteUrl ?? `https://anilist.co/anime/${media.id}`,
    type: media.format ?? null,
    episodes: media.episodes ?? null,
    score: media.averageScore != null ? media.averageScore / 10 : null,
    broadcast,
    streamingEpisodes: (media.streamingEpisodes ?? []).map((ep) => ({
      title: ep.title ?? null,
      thumbnail: ep.thumbnail ?? null,
      site: ep.site ?? null,
      url: ep.url ?? null,
    })),
  };
}

/** Get the current weekday in Asia/Tokyo — AniList's reference timezone. */
export function currentJstWeekday(): Weekday {
  const longDay = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "Asia/Tokyo",
  }).format(new Date());
  return longDay.toLowerCase() as Weekday;
}

/**
 * Weekly airing schedule filtered by weekday.
 * AniList uses broadcast day derived from air timestamps.
 */
export async function getWeeklySchedule(
  day: Weekday,
  options: { limit?: number } = {},
): Promise<AnimeSummary[]> {
  const { limit = 50 } = options;

  // AniList doesn't have a direct day filter — we fetch releasing anime
  // and filter by broadcast day client-side.
  const data = await anilistFetch<SchedulePage>(
    SCHEDULE_BY_DAY_QUERY,
    {},
    600,
  );

  const allMedia = data.Page.mediaList.map((entry) => entry.media);

  return allMedia
    .map(normalizeMedia)
    .filter((anime) => anime.broadcast.day?.toLowerCase() === day.toLowerCase())
    .slice(0, limit);
}

/** Get streaming links for a single anime from AniList. */
export async function getStreamingLinks(
  anilistId: number,
): Promise<StreamingLink[]> {
  const QUERY = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        title { romaji english }
        streamingEpisodes { title thumbnail site url }
      }
    }
  `;

  const data = await anilistFetch<MediaById>(
    QUERY,
    { id: anilistId },
    3600,
  );

  return (data.Media?.streamingEpisodes ?? [])
    .filter((ep) => ep.site && ep.url)
    .map((ep) => ({
      name: ep.site!,
      url: ep.url!,
    }));
}
