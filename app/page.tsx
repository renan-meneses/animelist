import { Tv } from "lucide-react";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5 shadow-2xl">
        <Tv className="h-10 w-10 text-rose-500" aria-hidden />
      </div>
      <h1 className="bg-gradient-to-r from-rose-400 via-pink-400 to-violet-400 bg-clip-text text-4xl font-bold text-transparent">
        AniCal
      </h1>
      <p className="max-w-md text-sm text-zinc-400">
        Anime release calendar &amp; dashboard — scaffold initialized. Data
        models, authentication, and the weekly schedule land in the upcoming
        commits.
      </p>
    </main>
  );
}
