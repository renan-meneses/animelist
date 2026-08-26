"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AnimeSummary, FavoriteDTO } from "@/lib/types";
import { useAuth } from "./auth-provider";

interface FavoritesContextValue {
  favorites: FavoriteDTO[];
  favoriteIds: ReadonlySet<number>;
  isLoaded: boolean;
  isFavorite: (anilistId: number) => boolean;
  /** Optimistically favorites/unfavorites an anime and syncs with the API. */
  toggleFavorite: (anime: AnimeSummary) => Promise<void>;
  isToggling: (anilistId: number) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function toPayload(anime: AnimeSummary): FavoriteDTO {
  return {
    anilistId: anime.anilistId,
    title: anime.title,
    imageUrl: anime.imageUrl || null,
    url: anime.url,
    type: anime.type,
    episodes: anime.episodes,
    score: anime.score,
    broadcastDay: anime.broadcast.day,
    broadcastTime: anime.broadcast.time,
  };
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [rawFavorites, setRawFavorites] = useState<FavoriteDTO[]>([]);
  // Which user id the rawFavorites snapshot belongs to — lets us derive
  // loading/empty states without calling setState synchronously in effects.
  const [fetchedFor, setFetchedFor] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(new Set());

  // Sync favorites with the API whenever the signed-in user changes.
  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    fetch("/api/favorites")
      .then(async (response) =>
        response.ok ? ((await response.json()) as { data: FavoriteDTO[] }).data : [],
      )
      .then((data) => {
        if (!cancelled) {
          setRawFavorites(data);
          setFetchedFor(user.id);
        }
      })
      .catch(() => {
        if (!cancelled) setFetchedFor(user.id);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Derived state — no effect needed.
  const favorites = useMemo(() => (user ? rawFavorites : []), [user, rawFavorites]);
  const isLoaded = !user || fetchedFor === user.id;

  const favoriteIds = useMemo(
    () => new Set(favorites.map((favorite) => favorite.anilistId)),
    [favorites],
  );

  const toggleFavorite = useCallback(
    async (anime: AnimeSummary) => {
      if (!user) return;

      const wasFavorite = favoriteIds.has(anime.anilistId);
      // Optimistic update — reverted on failure.
      if (wasFavorite) {
        setRawFavorites((current) => current.filter((favorite) => favorite.anilistId !== anime.anilistId));
      } else {
        setRawFavorites((current) => [toPayload(anime), ...current]);
      }
      setPendingIds((current) => new Set(current).add(anime.anilistId));

      try {
        const response = wasFavorite
          ? await fetch(`/api/favorites/${anime.anilistId}`, { method: "DELETE" })
          : await fetch("/api/favorites", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(toPayload(anime)),
            });

        if (!response.ok) throw new Error(`Favorites API responded ${response.status}`);
      } catch (error) {
        console.warn("Failed to sync favorite, reverting.", error);
        setRawFavorites((current) =>
          wasFavorite
            ? [toPayload(anime), ...current]
            : current.filter((favorite) => favorite.anilistId !== anime.anilistId),
        );
      } finally {
        setPendingIds((current) => {
          const next = new Set(current);
          next.delete(anime.anilistId);
          return next;
        });
      }
    },
    [user, favoriteIds],
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      favoriteIds,
      isLoaded,
      isFavorite: (anilistId) => favoriteIds.has(anilistId),
      toggleFavorite,
      isToggling: (anilistId) => pendingIds.has(anilistId),
    }),
    [favorites, favoriteIds, isLoaded, toggleFavorite, pendingIds],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within <FavoritesProvider>");
  return context;
}
