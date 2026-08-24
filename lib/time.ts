import type { AnimeSummary } from "./types";

/**
 * Broadcast times reported by MyAnimeList are in JST (UTC+9).
 * These helpers convert them to UTC and to human friendly labels.
 */

const JST_UTC_OFFSET_HOURS = 9;

const DAY_LABELS: Record<string, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

/** "23:00" (JST) → "14:00" (UTC). Returns null for malformed input. */
export function jstToUtc(time: string | null | undefined): string | null {
  if (!time) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  if (hours > 23) return null;
  const utcHours = (hours - JST_UTC_OFFSET_HOURS + 24) % 24;
  return `${String(utcHours).padStart(2, "0")}:${match[2]}`;
}

export interface BroadcastLabel {
  primary: string; // e.g. "Mon · 14:00 UTC"
  secondary: string; // e.g. "23:00 JST"
}

export function formatBroadcast(anime: Pick<AnimeSummary, "broadcast">): BroadcastLabel | null {
  const day = anime.broadcast.day;
  const timeJst = anime.broadcast.time;
  if (!day || !timeJst) return null;

  const timeUtc = jstToUtc(timeJst);
  const label = DAY_LABELS[day.toLowerCase()] ?? day.slice(0, 3);
  return {
    primary: `${label}${timeUtc ? ` · ${timeUtc} UTC` : ""}`,
    secondary: `${timeJst} JST`,
  };
}
