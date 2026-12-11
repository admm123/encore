# The Heist: data

About 6,600 films that can be typed, with worldwide earnings and the facts the daily questions are made of.

| Step | What |
| --- | --- |
| `01-tmdb.mjs` | every film with at least 700 ratings on TMDB (needs `TMDB_API_KEY` in `.env`) → `data/` (not in git) |
| `02-wikipedia.mjs` | worldwide earnings from each film's Wikipedia infobox (about 30 minutes, can be stopped and continued) |
| `03-build.ts` | checks earnings, tags every film → `output/`, loaded by `npm run db:seed` |
| `04-try-a-year.ts` | tries the question machine for a year, prints a report and a sample week |

`npm run pipeline:heist` runs steps 1 to 3. TMDB allows keeping its data for 6 months: delete `data/tmdb.json` and rerun now and then.

- **Earnings:** Wikipedia first (TMDB often has only the US total), TMDB where Wikipedia has none, rentals or one country.
  `earnings-by-hand.json` (TMDB id → dollars or `null`) overrules both. Disagreements are listed in `data/report.json`.
- **Questions** are one to three tags (`src/games/heist/lib/catalog.ts`); a new topic needs its phrases there and a rule in step 3.
- **The vault of a day** is built by `src/games/heist/lib/daily.ts` when the day's first visitor comes, and stored in `heist_days`.
