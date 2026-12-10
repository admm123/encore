# Encore

A hub of minigames in two tenants: **Songs** (`/songs`) and **Movies** (`/movies`: Box Office, data in `pipeline/box-office`); `/` lets
you pick one. Tenants live in `src/config/tenants.ts`, games in `src/games/registry.ts` (`tenant` field). First game: **Hit of the Year** — guess the biggest Slovak/Czech hit of every year since 1970.

## Run

Needs Node 20+ and Docker.

```bash
npm install
cp .env.example .env
npm run db:setup   # starts Postgres (Docker, port 5433), creates tables, loads songs
npm run dev        # http://localhost:3000
```

## Database

Postgres runs in Docker (`docker-compose.yml`); tables are defined in `src/db/schema.ts` with Drizzle.

| Script | What it does |
|---|---|
| `npm run db:up` / `db:down` | start / stop the database container (data is kept in a Docker volume) |
| `npm run db:generate` | after changing `schema.ts`: write a migration to `src/db/migrations` |
| `npm run db:migrate` | apply migrations |
| `npm run db:seed` | load games, editions and songs (safe to rerun) |
| `npm run db:studio` | browse the data in the browser |

Song data is built by `pipeline/hit-of-the-year` (see its README), then loaded with `db:seed`.

## Anonymous stats

No logins, no cookies, no personal data. What is stored:

- **Visitors:** one row per visitor per day, identified by `hash(IP + browser + salt of the day)`. The salt is
  deleted when the day ends, so hashes can't be traced back or linked across days. IPs are never stored.
- **Page views** per page per day (only real pages; bots and test browsers are ignored).
- **Games:** each game played: edition, number of players, years played, final scores (no nicknames;
  players are seat numbers), and every pick with its points (points are calculated on the server).
- **Broken previews:** songs whose Deezer preview is really gone (checked with Deezer before counting).

Tracking endpoints are rate-limited (120 events per minute per visitor).

**Admin page:** `/admin/stats`, protected by `ADMIN_PASSWORD` from `.env` (any user name). It shows traffic,
games, and data problems: hardest years, wrong songs picked most, broken previews, points by turn.

Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`.

## Layout

```
src/
  app/                       routes: landing page, /games/<slug>, /api
  config/site.ts             hub name, tagline
  components/layout/         navbar, footer
  components/ui/             shared visuals (vinyl, equalizer, …)
  db/                        database: schema, client, seed, migrations
  lib/                       shared code: Deezer client, preview player, helpers
  games/
    registry.ts              list of games (navbar + landing are built from it)
    hit-of-the-year/
      HitOfTheYear.tsx       the game's main component (which screen is showing)
      components/            screens: intro, round, song card, reveal, results, …
      editions.ts            song sets per country (Czech & Slovak, …)
      server/                database queries (rounds, editions)
      lib/                   scoring, players, saved game, decade colours
pipeline/hit-of-the-year/    scripts that build the game's song data
```

## Adding a game

1. Add an entry to `src/games/registry.ts`.
2. Put the game in `src/games/<slug>/` and its page in `src/app/games/<slug>/page.tsx`.

## Languages

English and Slovak. All texts are in `src/i18n/messages/` (`en.tsx`, `sk.tsx`); a text missing in one language is a
type error. The legal pages are in `src/components/legal/*.en.tsx` / `*.sk.tsx`, Slovak film titles come from TMDB
(`npm run pipeline:movies`). The first visit follows the browser's language (Slovak and Czech → Slovak, otherwise
English); the EN / SK switch stores the choice in the cookie `encore-language`. The admin page is English only.
