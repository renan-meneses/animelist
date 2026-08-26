"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  CalendarClock,
  ExternalLink,
  Heart,
  Loader2,
  Play,
  Star,
} from "lucide-react";
import { formatBroadcast } from "@/lib/time";
import {
  STREAMING_SEARCH_LINKS,
  streamingSearchUrl,
  type AnimeSummary,
  type StreamingLink,
} from "@/lib/types";
import { useAuth } from "./auth-provider";
import { useFavorites } from "./favorites-provider";
import Logo from "./logo";

interface AnimeCardProps {
  anime: AnimeSummary;
  /** Prioritize the cover image (above-the-fold cards). */
  priority?: boolean;
}

/** Lazily fetches official streaming platforms when the dropdown opens. */
function useStreamingLinks(anilistId: number, enabled: boolean) {
  const [links, setLinks] = useState<StreamingLink[] | null>(null);

  useEffect(() => {
    if (!enabled || links !== null) return;

    let cancelled = false;
    fetch(`/api/streaming/${anilistId}`)
      .then((response) => (response.ok ? response.json() : { data: [] }))
      .then((payload: { data?: StreamingLink[] }) => {
        if (!cancelled) setLinks(payload.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setLinks([]);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, anilistId, links]);

  // Derived: fetching while the panel is open but no result arrived yet.
  const isLoading = enabled && links === null;
  return { links, isLoading };
}

export function AnimeCard({ anime, priority = false }: AnimeCardProps) {
  const { user, openAuth } = useAuth();
  const { isFavorite, toggleFavorite, isToggling } = useFavorites();
  const [isWatchOpen, setIsWatchOpen] = useState(false);
  const { links, isLoading } = useStreamingLinks(anime.anilistId, isWatchOpen);

  const favorited = isFavorite(anime.anilistId);
  const busy = isToggling(anime.anilistId);
  const broadcast = formatBroadcast(anime);

  // Known streamers first, then generic platform search deep-links.
  const watchOptions = useMemo<StreamingLink[]>(() => {
    const known = (links ?? []).filter((link) => link.name && link.url);
    const seen = new Set(known.map((link) => link.name.trim().toLowerCase()));
    const fallback = STREAMING_SEARCH_LINKS.filter(
      (candidate) => !seen.has(candidate.name.toLowerCase()),
    ).map((candidate) => ({
      name: candidate.name,
      url: streamingSearchUrl(candidate, anime.title),
    }));
    return [...known, ...fallback];
  }, [links, anime.title]);

  function handleHeartClick() {
    if (!user) {
      openAuth("login");
      return;
    }
    void toggleFavorite(anime);
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-zinc-900/80 shadow-lg transition hover:border-rose-500/30 hover:shadow-rose-500/5">
      {/* Cover */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-800">
        {anime.imageUrl ? (
          <Image
            src={anime.imageUrl}
            alt={anime.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover transition duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid h-full place-items-center bg-gradient-to-br from-zinc-800 to-zinc-900">
            <Logo className="h-12 w-12 opacity-30" />
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent"
          aria-hidden
        />

        {anime.score != null && (
          <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-lg bg-black/65 px-2 py-1 text-xs font-semibold text-amber-300 backdrop-blur-sm">
            <Star className="h-3.5 w-3.5 fill-amber-300" aria-hidden />
            {anime.score.toFixed(2)}
          </span>
        )}

        <button
          type="button"
          onClick={handleHeartClick}
          disabled={busy}
          aria-label={favorited ? `Remove ${anime.title} from favorites` : `Add ${anime.title} to favorites`}
          aria-pressed={favorited}
          className={`absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full backdrop-blur-sm transition active:scale-90 disabled:opacity-70 ${
            favorited
              ? "bg-rose-500 text-white shadow-lg shadow-rose-500/40"
              : "bg-black/60 text-zinc-200 hover:bg-rose-500/80 hover:text-white"
          }`}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Heart className={`h-4 w-4 ${favorited ? "fill-current" : ""}`} aria-hidden />
          )}
        </button>

        {broadcast && (
          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center gap-1.5 text-xs font-medium text-white">
            <span className="inline-flex items-center gap-1 rounded-lg bg-black/65 px-2 py-1 tabular-nums backdrop-blur-sm">
              <CalendarClock className="h-3.5 w-3.5 text-sky-400" aria-hidden />
              {broadcast.primary}
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <a
          href={anime.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`${anime.title} on AniList`}
          className="line-clamp-2 min-h-[2.6rem] text-sm font-semibold leading-snug text-zinc-100 transition group-hover:text-rose-300"
        >
          {anime.title}
        </a>

        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          {anime.type && <span className="rounded-md bg-white/5 px-1.5 py-0.5">{anime.type}</span>}
          {anime.episodes != null && (
            <span className="rounded-md bg-white/5 px-1.5 py-0.5">{anime.episodes} eps</span>
          )}
          {broadcast?.secondary && (
            <span className="ml-auto tabular-nums text-zinc-500" title={broadcast.secondary}>
              {broadcast.secondary}
            </span>
          )}
        </div>

        {/* Where to watch */}
        <div className="relative mt-auto pt-1">
          {isWatchOpen && (
            <button
              type="button"
              aria-label="Close watch options"
              onClick={() => setIsWatchOpen(false)}
              className="fixed inset-0 z-30 cursor-default"
            />
          )}

          <button
            type="button"
            onClick={() => setIsWatchOpen((open) => !open)}
            aria-expanded={isWatchOpen}
            className="relative z-40 flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-sky-400/40 hover:text-sky-300"
          >
            <Play className="h-3.5 w-3.5" aria-hidden />
            Where to watch
          </button>

          {isWatchOpen && (
            <div className="scrollbar-thin absolute bottom-full z-40 mb-2 max-h-56 w-full space-y-0.5 overflow-y-auto rounded-xl border border-white/10 bg-zinc-900 p-1.5 shadow-2xl">
              <p className="px-2 pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Streaming platforms
              </p>
              {isLoading && (
                <p className="flex items-center gap-2 px-2 py-2 text-xs text-zinc-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  Checking platforms…
                </p>
              )}
              {!isLoading &&
                watchOptions.map((option) => (
                  <a
                    key={option.name}
                    href={option.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-sky-500/10 hover:text-sky-300"
                  >
                    {option.name}
                    <ExternalLink className="h-3 w-3 opacity-60" aria-hidden />
                  </a>
                ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default AnimeCard;
