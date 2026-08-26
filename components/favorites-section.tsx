"use client";

import { useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight, Heart, Sparkles } from "lucide-react";
import { anilistUrl, type AnimeSummary, type FavoriteDTO } from "@/lib/types";
import { useAuth } from "./auth-provider";
import { useFavorites } from "./favorites-provider";
import AnimeCard from "./anime-card";

/** Maps the stored favorite snapshot back to the card-rendering shape. */
function favoriteToSummary(favorite: FavoriteDTO): AnimeSummary {
  return {
    anilistId: favorite.anilistId,
    title: favorite.title,
    imageUrl: favorite.imageUrl ?? "",
    url: favorite.url ?? anilistUrl(favorite.anilistId),
    type: favorite.type,
    episodes: favorite.episodes,
    score: favorite.score,
    broadcast: {
      day: favorite.broadcastDay,
      time: favorite.broadcastTime,
      string: null,
    },
  };
}

export function FavoritesSection() {
  const { user, isLoading: authLoading, openAuth } = useAuth();
  const { favorites, isLoaded } = useFavorites();
  const scrollerRef = useRef<HTMLDivElement>(null);

  const cards = useMemo(() => favorites.map(favoriteToSummary), [favorites]);

  function scrollByCards(direction: -1 | 1) {
    scrollerRef.current?.scrollBy({ left: direction * 640, behavior: "smooth" });
  }

  // Session still being restored — keep layout stable.
  if (authLoading) {
    return (
      <section className="py-8">
        <div className="h-7 w-52 animate-pulse rounded-lg bg-white/5" />
        <div className="mt-4 flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="aspect-[3/4] w-[210px] shrink-0 animate-pulse rounded-2xl bg-zinc-900" />
          ))}
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="relative mt-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600/15 via-zinc-900 to-rose-600/10 px-6 py-10 sm:px-10">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-rose-500/20 blur-3xl"
          aria-hidden
        />
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden />
            Free account
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Build your personal watchlist.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Create a free account to favorite the anime you follow. Your picks
            will pin to the top of the dashboard so you always know what&apos;s
            airing next.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-400"
            >
              Join free
            </button>
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/5"
            >
              Sign in
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="favorites" className="scroll-mt-24 py-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
            <Heart className="h-5 w-5 fill-rose-500 text-rose-500" aria-hidden />
            My Favorites
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs font-medium text-zinc-400">
              {favorites.length}
            </span>
          </h2>
          <p className="mt-1 text-sm text-zinc-500">Pinned from your weekly schedule.</p>
        </div>

        <div className="hidden gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            aria-label="Scroll favorites left"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-zinc-300 transition hover:border-rose-400/40 hover:text-rose-300"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => scrollByCards(1)}
            aria-label="Scroll favorites right"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-zinc-300 transition hover:border-rose-400/40 hover:text-rose-300"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      {!isLoaded ? (
        <div className="mt-4 h-1 w-40 overflow-hidden rounded bg-white/5">
          <div className="h-full w-1/2 animate-pulse rounded bg-rose-500/60" />
        </div>
      ) : favorites.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-white/10 px-5 py-8">
          <Heart className="h-5 w-5 shrink-0 text-zinc-600" aria-hidden />
          <p className="text-sm text-zinc-400">
            No favorites yet — tap the{" "}
            <Heart className="inline h-3.5 w-3.5 text-rose-400" aria-hidden /> on any card below
            and it will show up here instantly.
          </p>
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="scrollbar-thin mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
        >
          {cards.map((anime) => (
            <div key={anime.anilistId} className="w-[190px] shrink-0 snap-start sm:w-[215px]">
              <AnimeCard anime={anime} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default FavoritesSection;
