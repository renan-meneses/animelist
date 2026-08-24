# Anime List — Anime Release Calendar & Dashboard

A full-stack web app to track currently airing seasonal anime, see the exact
day/time each episode drops, and keep a personal favorites dashboard.

Built with **Next.js (App Router) · TypeScript · Tailwind CSS · Prisma (SQLite)
· JWT auth (HttpOnly cookies)** and data from the open
[Jikan API v4](https://docs.api.jikan.moe/) (MyAnimeList).

## Features

- **Weekly release calendar** — day-of-week tabs powered by Jikan `/schedules`.
- **Broadcast times** — original JST slot converted to UTC for every airing.
- **Streaming links** — official platforms (Crunchyroll, Netflix, …) per anime.
- **Accounts** — register/login with bcrypt-hashed passwords and JWT sessions
  stored in HttpOnly cookies.
- **Favorites dashboard** — favorite/unfavorite any anime; your picks are shown
  at the top of the dashboard.

## Getting started

```bash
npm install
cp .env.example .env          # then set a strong JWT_SECRET
npx prisma db push            # create the SQLite database + client
npm run dev                   # http://localhost:3000
```

## Scripts

| Command           | Purpose                                    |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Start the dev server                       |
| `npm run build`   | Generate the Prisma client and build       |
| `npm run lint`    | ESLint                                     |
| `npx prisma studio` | Browse the database                      |

## Project structure

```
app/                  App Router pages and API route handlers
  api/auth/…          register / login / logout / me
  api/favorites/…     favorites CRUD (JWT protected)
  api/schedule        weekly schedule proxy (cached)
  api/streaming/…     streaming platform proxy (cached)
components/           Client components (navbar, modals, cards, providers)
lib/                  prisma client, JWT utils, Jikan API wrapper, types
prisma/               schema.prisma + SQLite database
```

## Roadmap

The project was implemented in sequential commits simulating realistic
development time:

| Step | Commit                                            | Time     |
| ---- | ------------------------------------------------- | -------- |
| 1    | `chore: initialize Next.js 14 project…`           | 10:00 AM |
| 2    | `feat(db): add Prisma models…`                    | 10:35 AM |
| 3    | `feat(auth): implement registration, login…`      | 11:20 AM |
| 4    | `feat(favorites): create CRUD API routes…`        | 12:00 PM |
| 5    | `feat(ui): build Navbar, Login Modal…`            | 12:50 PM |
| 6    | `feat(ui): build AnimeCard component…`            | 01:35 PM |
| 7    | `feat(dashboard): integrate weekly anime…`        | 02:15 PM |
