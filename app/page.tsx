import { CalendarHeart, Clock4, TvMinimalPlay } from "lucide-react";
import { currentJstWeekday } from "@/lib/anilist";
import FavoritesSection from "@/components/favorites-section";
import ScheduleExplorer from "@/components/schedule-explorer";
import Footer from "@/components/footer";

// Broadcast data changes throughout the day; always render fresh.
export const dynamic = "force-dynamic";

function Hero({ today }: { today: string }) {
  return (
    <section className="relative mt-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-rose-600/15 via-zinc-900 to-violet-600/15 px-6 py-12 sm:px-10 sm:py-16">
      <div
        className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-rose-500/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl"
        aria-hidden
      />

      <div className="relative max-w-2xl">
        <span className="animate-rise-in inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium capitalize text-zinc-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden />
          Airing now — {today} in Japan
        </span>
        <h1 className="animate-rise-in mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Never miss an{" "}
          <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-violet-400 bg-clip-text text-transparent">
            episode
          </span>{" "}
          again.
        </h1>
        <p className="animate-rise-in mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          Live weekly calendar of currently airing anime — with exact broadcast
          times converted from JST and direct links to official streaming
          platforms.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-medium text-zinc-300">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
            <TvMinimalPlay className="h-3.5 w-3.5 text-rose-400" aria-hidden />
            Seasonal simulcast schedule
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 tabular-nums">
            <Clock4 className="h-3.5 w-3.5 text-sky-400" aria-hidden />
            JST → UTC conversion
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
            <CalendarHeart className="h-3.5 w-3.5 text-violet-400" aria-hidden />
            Personal favorites dashboard
          </span>
        </div>

        <a
          href="#schedule"
          className="mt-7 inline-block rounded-lg bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-400"
        >
          Browse the week ↓
        </a>
      </div>
    </section>
  );
}

export default function Home() {
  const today = currentJstWeekday();

  return (
    <>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 sm:px-6">
        <Hero today={today} />

        {/* Prominent favorites dashboard for signed-in users */}
        <FavoritesSection />

        <section id="schedule" className="scroll-mt-24 py-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                Weekly release calendar
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Episode drop days and times · UTC labels, original JST slot on each card.
              </p>
            </div>
          </div>

          <ScheduleExplorer initialDay={today} />
        </section>
      </main>

      <Footer />
    </>
  );
}
