// Step 4: the song pool the game draws its rounds from → output/tracks-hardstyle-uptempo.json
// (load it with `npm run db:seed`), plus a readable report in data/report.txt.
import "./run-here.mjs";
import fs from "node:fs";
import { readJson, writeJson } from "../../lib.mjs";

const POOL_SIZE = 4000; // most popular songs on Deezer; further down they get too obscure to guess

const listens = readJson("data/listens.json", {}); // from step 3
const pool = readJson("data/tracks.json", [])
  .slice(0, POOL_SIZE)
  .map((t) => {
    const lb = listens[String(t.id)];
    return {
      id: t.id,
      artist: t.artist,
      title: t.title,
      deezerRank: t.rank,
      listens: lb?.listens || null,
      listeners: lb?.listeners || null,
    };
  });
writeJson("output/tracks-hardstyle-uptempo.json", pool);

const withPlays = pool.filter((t) => t.listens);
const fmt = (n) => n.toLocaleString("en");
const report = [
  `POOL ${pool.length} songs (top ${POOL_SIZE} by Deezer popularity) · with ListenBrainz listens: ${withPlays.length}`,
  "",
  "TOP 50 BY LISTENBRAINZ LISTENS",
  ...[...withPlays].sort((a, b) => b.listens - a.listens).slice(0, 50).map((t) => `${fmt(t.listens).padStart(12)}  ${t.artist} – ${t.title}`),
  "",
  "TOP 50 BY DEEZER POPULARITY",
  ...pool.slice(0, 50).map((t) => `${String(t.deezerRank).padStart(8)}  ${t.artist} – ${t.title}`),
  "",
  "ARTISTS IN THE POOL (songs)",
  ...Object.entries(pool.reduce((m, t) => ((m[t.artist.split(" & ")[0]] = (m[t.artist.split(" & ")[0]] ?? 0) + 1), m), {}))
    .sort((a, b) => b[1] - a[1])
    .map(([a, n]) => `${String(n).padStart(4)}  ${a}`),
];
fs.writeFileSync("data/report.txt", report.join("\n"));
console.log(`pool ${pool.length}, with ListenBrainz listens ${withPlays.length}, artists ${new Set(pool.map((t) => t.artist.split(" & ")[0])).size}`);
