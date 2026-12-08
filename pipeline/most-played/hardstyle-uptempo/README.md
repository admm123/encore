# Most Played — Hardstyle / Uptempo song data

Builds the song pool the game draws random rounds from. Run in order (from any folder);
Deezer and Last.fm answers are cached in `data/`, so reruns are fast.

| Step | Script | What it does |
|---|---|---|
| 1 | `01-resolve-artists.mjs` | Finds every artist of `artists-seed.txt` on Deezer, keeps only real hardstyle/uptempo artists (genre check through Deezer's related artists) and discovers more → `data/artists.json`, `data/artists-report.txt` |
| 2 | `02-fetch-tracks.mjs` | Top 50 tracks per artist with popularity and preview, one entry per song (versions and collabs merged, remixes/live left out) → `data/tracks.json` |
| 3 | `03-lastfm-playcounts.mjs` | Real play counts from Last.fm for the 5,000 most popular songs (needs `LASTFM_API_KEY` in `.env`) → `data/lastfm.json` |
| 4 | `04-build-output.mjs` | The pool: 4,000 most popular songs with both numbers → `output/tracks-hardstyle-uptempo.json`, readable `data/report.txt` |

Then `npm run db:seed` loads the pool into the database.

**Artist list**
- `artists-seed.txt`: hand-made starting list (own knowledge + Wikipedia categories). Names marked `!` are the anchors the genre check starts from.
- An artist from the list is accepted when one of its Deezer related artists is already accepted.
- Artists not in the list are discovered when 3 listed artists point to them.
- `artists-exclude.txt`: strays the related-artist graph pulls in (mainstream EDM, French hardtek).
- To add or remove artists, edit these two files and rerun from step 1.

**Genre fence:** a song counts only when its main artist is an accepted artist (so "David Guetta & Showtek"
is out). Showtek's own songs are skipped too: today their popular tracks are EDM.
