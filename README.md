# Encore

A hub of music minigames. First game: **Hit of the Year** — guess the biggest Slovak/Czech hit of every year since 1970.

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
