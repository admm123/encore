# Encore

A hub of music minigames. First game: **Hit of the Year** — guess the biggest Slovak/Czech hit of every year since 1970.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`,
`npm run pipeline:rounds` (rebuild the game's song data, see `pipeline/hit-of-the-year/README.md`).

## Layout

```
src/
  app/                       routes: landing page, /games/<slug>, /api
  config/site.ts             hub name, tagline
  components/layout/         navbar, footer
  components/ui/             shared visuals (vinyl, equalizer, …)
  lib/                       shared code: Deezer client, preview player, helpers
  games/
    registry.ts              list of games (navbar + landing are built from it)
    hit-of-the-year/
      HitOfTheYear.tsx       the game's main component (which screen is showing)
      components/            screens: intro, round, song card, reveal, results, …
      lib/                   scoring, saved game, decade colours
      data/                  rounds built by the pipeline
pipeline/hit-of-the-year/    scripts that build the game's song data
```

## Adding a game

1. Add an entry to `src/games/registry.ts`.
2. Put the game in `src/games/<slug>/` and its page in `src/app/games/<slug>/page.tsx`.
