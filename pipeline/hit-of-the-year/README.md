# Hit of the Year — song data pipeline

Builds the game's rounds (10 songs per year, 1970–2026, plus the year's hit) from
Deezer (popularity) and MusicBrainz (original release year).

Run in this order (from any folder). Each step reads/writes files in `data/`.

| Step | Script | What it does |
|---|---|---|
| 1 | `01-fetch-deezer-sk.mjs` | Top tracks of every Slovak artist in `artists-sk.txt` → `data/deezer-sk.json` |
| 2 | `02-fix-artists-sk.mjs` | Re-resolves artists Deezer matched wrongly |
| 3 | `03-fetch-deezer-cz.mjs` | Same for Czech artists in `artists-cz.txt` → `data/deezer-cz.json` |
| 4 | `04-build-pool.mjs` | Cleans the Slovak list into one song pool → `data/pool.json` |
| 5 | `05-merge-cz.mjs` | Adds the Czech songs to the pool |
| 6 | `06-clean-pool.mjs` | Removes foreign-language songs and wrongly merged artists |
| 7 | `07-fix-versions.mjs` | Swaps German recordings for the Czech/Slovak ones |
| 8 | `08-musicbrainz-years.mjs` | Original release year per song (cached in `data/musicbrainz-cache.json`) |
| 9 | `09-musicbrainz-songs.mjs` | Per-song lookup for songs step 8 couldn't date |
| 10 | `10-build-rounds.mjs` | Picks 10 songs per year and the hit → `output/rounds-cz-sk.json`, readable `data/report.txt` |
| 11 | `11-check-previews.mjs` | Checks every song still has a playable Deezer preview |

**Fixing data:** wrong years go in `year-fixes.json`; documented year winners (Bratislavská lýra,
Slávik "Hit roka", Czech Radio) are in the `OVERRIDES` list in `10-build-rounds.mjs`. Then rerun
step 10 (`npm run pipeline:rounds`) — no refetching needed.

**Getting it into the game:** the game reads rounds from the database. After rebuilding
`output/rounds-cz-sk.json`, run `npm run db:seed` to load it.
