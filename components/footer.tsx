import { ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
        <p>
          <span className="font-semibold text-zinc-300">Anime List</span> — anime
          release calendar &amp; dashboard.
        </p>
        <a
          href="https://docs.api.jikan.moe/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 transition hover:text-zinc-300"
        >
          Data provided by the Jikan API v4 (MyAnimeList)
          <ExternalLink className="h-3 w-3" aria-hidden />
        </a>
      </div>
    </footer>
  );
}

export default Footer;
