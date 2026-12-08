# Most Played — Hardstyle / Uptempo song data

Builds the song pool the game draws random rounds from. Run in order (from any folder);
Deezer, MusicBrainz and ListenBrainz answers are cached in `data/`, so reruns are fast.

| Step | Script | What it does |
|---|---|---|
| 1 | `01-resolve-artists.mjs` | Finds every artist of `artists-seed.txt` on Deezer, keeps only real hardstyle/uptempo artists (genre check through Deezer's related artists) and discovers more → `data/artists.json`, `data/artists-report.txt` |
| 2 | `02-fetch-tracks.mjs` | Top 50 tracks per artist with popularity and preview, one entry per song (versions and collabs merged, remixes/live left out) → `data/tracks.json` |
| 3 | `03-listenbrainz-listens.mjs` | Real play counts from ListenBrainz (free, no key): each song is matched to MusicBrainz by ISRC, else by artist + title, and the listens of all its versions are summed → `data/listens.json`. First run ~1 h (MusicBrainz allows 1 request/s) |
| 4 | `04-build-output.mjs` | The pool: 4,000 most popular songs with Deezer popularity and ListenBrainz listens → `output/tracks-hardstyle-uptempo.json`, readable `data/report.txt` |

Then `npm run db:seed` loads the pool into the database.

**Artist list**
- `artists-seed.txt`: hand-made starting list (own knowledge + Wikipedia categories). Names marked `!` are the anchors the genre check starts from.
- An artist from the list is accepted when one of its Deezer related artists is already accepted.
- Artists not in the list are discovered when 3 listed artists point to them.
- `artists-exclude.txt`: strays the related-artist graph pulls in (mainstream EDM, French hardtek).
- To add or remove artists, edit these two files and rerun from step 1.

**Genre fence:** a song counts only when its main artist is an accepted artist (so "David Guetta & Showtek"
is out). Showtek's own songs are skipped too: today their popular tracks are EDM.
