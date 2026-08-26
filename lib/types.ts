/**
 * Shared domain types used by both server and client code.
 */

export const WEEKDAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export function isWeekday(value: unknown): value is Weekday {
  return typeof value === "string" && (WEEKDAYS as readonly string[]).includes(value);
}

/** Broadcast slot as reported by AniList. */
export interface BroadcastInfo {
  /** Lowercased weekday, e.g. "monday" — null when unscheduled. */
  day: string | null;
  /** "HH:MM" in JST — null when unscheduled. */
  time: string | null;
  /** Human readable string, e.g. "Mondays at 23:00 (JST)". */
  string: string | null;
}

/** Streaming episode entry from AniList. */
export interface AnilistStreamingEpisode {
  title: string | null;
  thumbnail: string | null;
  site: string | null;
  url: string | null;
}

/** The minimal anime shape the UI renders. Produced by lib/anilist.ts. */
export interface AnimeSummary {
  anilistId: number;
  title: string;
  imageUrl: string;
  url: string;
  type: string | null;
  episodes: number | null;
  score: number | null;
  broadcast: BroadcastInfo;
  streamingEpisodes?: AnilistStreamingEpisode[];
}

/** Favorite record returned by /api/favorites. */
export interface FavoriteDTO {
  anilistId: number;
  title: string;
  imageUrl: string | null;
  url: string | null;
  type: string | null;
  episodes: number | null;
  score: number | null;
  broadcastDay: string | null;
  broadcastTime: string | null;
}

/** Authenticated user payload exchanged with the auth endpoints. */
export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

/** Streaming platform entry (name + official watch URL). */
export interface StreamingLink {
  name: string;
  url: string;
}

export function anilistUrl(anilistId: number): string {
  return `https://anilist.co/anime/${anilistId}`;
}

/** Sensible search deep-links used when an anime has no known streamer yet. */
export const STREAMING_SEARCH_LINKS: StreamingLink[] = [
  { name: "Crunchyroll", url: "https://www.crunchyroll.com/search?q=" },
  { name: "Netflix", url: "https://www.netflix.com/search?q=" },
  { name: "Disney+", url: "https://www.disneyplus.com/search?q=" },
  { name: "Hidive", url: "https://www.hidive.com/search?q=" },
];

export function streamingSearchUrl(link: StreamingLink, title: string): string {
  return link.url + encodeURIComponent(title);
}
