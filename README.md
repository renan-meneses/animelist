<div align="center">

<img src="app/icon.svg" width="96" alt="Anime List logo" />

# Anime List

**Anime Release Calendar & Dashboard**

[![Next.js](https://img.shields.io/badge/Next.js-App%20Router-000000?logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Prisma](https://img.shields.io/badge/Prisma-ORM%20·%20SQLite-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![Jikan API](https://img.shields.io/badge/Data-Jikan%20API%20v4-2E51A2)](https://docs.api.jikan.moe)

</div>

A full-stack web app to track currently airing seasonal anime, see the exact
day/time each episode drops, and keep a personal favorites dashboard.

Built with **Next.js (App Router) · TypeScript · Tailwind CSS · Prisma (SQLite)
· JWT auth (HttpOnly cookies)** and data from the open
[Jikan API v4](https://docs.api.jikan.moe/) (MyAnimeList).

## ✨ Features

- **Weekly release calendar** — day-of-week tabs powered by Jikan `/schedules`.
- **Broadcast times** — original JST slot converted to UTC for every airing.
- **Streaming links** — official platforms (Crunchyroll, Netflix, …) per anime,
  with search deep-links as fallback.
- **Accounts** — register/login with bcrypt-hashed passwords and JWT sessions
  stored in HttpOnly cookies.
- **Favorites dashboard** — favorite/unfavorite any anime with optimistic UI;
  your picks pin to the top of the dashboard.
- **Brand assets** — custom logo, SVG favicon and a dynamically generated
  social preview card (`/opengraph-image`, 1200×630 PNG).

## 🚀 Getting started

```bash
npm install
cp .env.example .env          # then set a strong JWT_SECRET
npx prisma db push            # create the SQLite database + client
npm run dev                   # http://localhost:3000
```

## 🧰 Scripts

| Command           | Purpose                                    |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Start the dev server                       |
| `npm run build`   | Generate the Prisma client and build       |
| `npm run lint`    | ESLint                                     |
| `npx prisma studio` | Browse the database                      |

## 🔌 API endpoints

| Method | Endpoint                    | Description                              |
| ------ | --------------------------- | ---------------------------------------- |
| POST   | `/api/auth/register`        | Create account + session cookie          |
| POST   | `/api/auth/login`           | Sign in + session cookie                 |
| POST   | `/api/auth/logout`          | Clear session cookie                     |
| GET    | `/api/auth/me`              | Current session user                     |
| GET    | `/api/favorites`            | List user favorites *(JWT required)*     |
| POST   | `/api/favorites`            | Favorite an anime *(JWT required)*       |
| DELETE | `/api/favorites/[malId]`    | Unfavorite an anime *(JWT required)*     |
| GET    | `/api/schedule?day=monday`  | Weekly airing schedule (cached proxy)    |
| GET    | `/api/streaming/[malId]`    | Official streaming platforms (cached)    |

## 🎨 Brand assets

| Asset                  | Location                        |
| ---------------------- | ------------------------------- |
| Logo mark (React/SVG)  | `components/logo.tsx`           |
| Favicon / app icon     | `app/icon.svg`                  |
| Social preview (OG)    | `app/opengraph-image.tsx` → served at `/opengraph-image` |

## 🗂 Project structure

```
app/                  App Router pages and API route handlers
  api/auth/…          register / login / logout / me
  api/favorites/…     favorites CRUD (JWT protected)
  api/schedule        weekly schedule proxy (cached)
  api/streaming/…     streaming platform proxy (cached)
  icon.svg            favicon / app icon
  opengraph-image.tsx social preview card generator
components/           Client components (navbar, modals, cards, providers, logo)
lib/                  prisma client, JWT utils, Jikan API wrapper, types
prisma/               schema.prisma + SQLite database
```

## 🛣 Roadmap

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
| 8    | `feat(ui): rebrand project to Anime List…`        | 03:00 PM |

---

<div align="center">

Data provided by the [Jikan API v4](https://docs.api.jikan.moe/) · MyAnimeList is not affiliated with this project.

</div>
