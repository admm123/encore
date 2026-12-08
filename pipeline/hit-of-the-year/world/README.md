# Hit of the Year — World edition

The biggest songs worldwide, one round per year 1970–2026, "all-time best songs" style:
each year's 10 songs are the ones from that year's Billboard Year-End Hot 100 that are the most
popular on Deezer **today**; the most popular is the hit of the year, the second the runner-up.

| Step | Script | What it does |
|---|---|---|
| 1 | `01-billboard.mjs` | Billboard Year-End Hot 100 of every year from Wikipedia (2 batched requests) → `data/billboard.json` |
| 2 | `02-deezer.mjs` | Finds each song on Deezer: original recording with a preview (live, remix, karaoke, covers left out), most popular match → `data/deezer.json` (~15 min first run, cached) |
| 3 | `03-build-rounds.mjs` | Top 10 per year by today's popularity, max 2 songs per artist, each song only in its first chart year → `../output/rounds-world.json`, readable `data/report.txt` |

Then `npm run db:seed`. Check `data/report.txt` for wrong matches; songs can be excluded or
fixed the same way as in the Czech & Slovak pipeline.
