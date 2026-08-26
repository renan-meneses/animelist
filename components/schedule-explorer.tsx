"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarClock, RefreshCw } from "lucide-react";
import type { AnimeSummary, Weekday } from "@/lib/types";
import AnimeCard from "./anime-card";
import DayTabs from "./day-tabs";

interface ScheduleExplorerProps {
  initialDay: Weekday;
}

/** Per-day client cache so revisited tabs render instantly. */
type ScheduleCache = Partial<Record<Weekday, AnimeSummary[]>>;

export function ScheduleExplorer({ initialDay }: ScheduleExplorerProps) {
  const [activeDay, setActiveDay] = useState<Weekday>(initialDay);
  const [anime, setAnime] = useState<AnimeSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // bumped to retry
  const cacheRef = useRef<ScheduleCache>({});

  useEffect(() => {
    const cached = cacheRef.current[activeDay];
    if (cached) {
      setAnime(cached);
      setError(null);
      return;
    }

    let cancelled = false;
    setAnime(null);
    setError(null);

    fetch(`/api/schedule?day=${activeDay}`)
      .then(async (response) => {
        const payload = (await response.json()) as { data?: AnimeSummary[]; error?: string };
        if (!response.ok || !payload.data) {
          throw new Error(payload.error ?? "Schedule unavailable.");
        }
        return payload.data;
      })
      .then((data) => {
        if (cancelled) return;
        cacheRef.current[activeDay] = data;
        setAnime(data);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof Error ? cause.message : "Something went wrong loading the schedule.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [activeDay, attempt]);

  const handleRetry = useCallback(() => {
    delete cacheRef.current[activeDay];
    setAttempt((value) => value + 1);
  }, [activeDay]);

  return (
    <div className="space-y-6">
      <DayTabs active={activeDay} today={initialDay} onChange={setActiveDay} disabled={anime === null && !error} />

      {error && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 px-6 py-10 text-center">
          <p className="text-sm text-rose-300">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-rose-400/40 hover:text-rose-300"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            Try again
          </button>
        </div>
      )}

      {!error && anime === null && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <div key={index} className="animate-pulse space-y-3 rounded-2xl border border-white/5 bg-zinc-900/60 p-0">
              <div className="aspect-[3/4] rounded-t-2xl bg-zinc-800/70" />
              <div className="space-y-2 p-3.5">
                <div className="h-3.5 w-4/5 rounded bg-zinc-800" />
                <div className="h-3 w-1/2 rounded bg-zinc-800" />
                <div className="h-7 w-full rounded-lg bg-zinc-800/60" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!error && anime !== null && anime.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
          <CalendarClock className="h-8 w-8 text-zinc-600" aria-hidden />
          <p className="text-sm font-medium text-zinc-300">Nothing airs on this day.</p>
          <p className="text-xs text-zinc-500">Try another weekday tab.</p>
        </div>
      )}

      {!error && anime !== null && anime.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {anime.map((item, index) => (
            <AnimeCard key={item.anilistId} anime={item} priority={index < 5} />
          ))}
        </div>
      )}
    </div>
  );
}

export default ScheduleExplorer;
