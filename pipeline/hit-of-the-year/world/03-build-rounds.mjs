// Step 3: one round per year → ../output/rounds-world.json (load it with `npm run db:seed`).
// A year's round = the 10 songs of its Billboard year-end list that are most popular on Deezer
// today ("all-time best songs"): the most popular one is the hit of the year, the second the
// runner-up. At most 2 songs per artist; a song that charted in two years only counts in the first.
import "./run-here.mjs";
import fs from "node:fs";
import { norm, readJson, writeJson } from "../../lib.mjs";

const SONGS_PER_ROUND = 10;
const MAX_PER_ARTIST = 2;

// Christmas songs come back into the charts every December, decades after their release
const CHRISTMAS = /christmas|santa|holly jolly|jingle|mistletoe|feliz navidad|wonderful time of the year|let it snow|sleigh ride|rudolph|winter wonderland/i;
const found = readJson("data/deezer.json", []).filter((s) => !CHRISTMAS.test(s.title));
const mainArtist = (a) => norm(a.split(/\s+(?:featuring|feat\.?|ft\.?|with|and|&|x|vs\.?)\s+|,\s*/i)[0]);

// first year each song (Deezer id, or same artist + title) charted
const seen = new Set();
const byYear = new Map();
for (const s of [...found].sort((a, b) => a.year - b.year || a.pos - b.pos)) {
  const keys = [`id:${s.deezerId}`, `song:${mainArtist(s.artist)}|${norm(s.title)}`];
  if (keys.some((k) => seen.has(k))) continue;
  keys.forEach((k) => seen.add(k));
  if (!byYear.has(s.year)) byYear.set(s.year, []);
  byYear.get(s.year).push(s);
}

const rounds = [];
const report = [];
for (const [year, songs] of [...byYear].sort((a, b) => a[0] - b[0])) {
  const perArtist = new Map();
  const picked = [];
  for (const s of [...songs].sort((a, b) => b.rank - a.rank)) {
    const artist = mainArtist(s.artist);
    if ((perArtist.get(artist) ?? 0) >= MAX_PER_ARTIST) continue;
    perArtist.set(artist, (perArtist.get(artist) ?? 0) + 1);
    picked.push(s);
    if (picked.length === SONGS_PER_ROUND) break;
  }
  if (picked.length < SONGS_PER_ROUND || picked[0].rank === picked[1].rank) {
    console.warn(`${year}: skipped (${picked.length} songs)`);
    continue;
  }
  rounds.push({
    year,
    hitId: picked[0].deezerId,
    runnerUpId: picked[1].deezerId,
    songs: picked.map((s) => ({ id: s.deezerId, artist: s.artist, title: s.title })),
  });
  report.push(
    `${year}  👑 ${picked[0].artist} – ${picked[0].title} (chart #${picked[0].pos}, Deezer ${picked[0].rank})`,
    `      🥈 ${picked[1].artist} – ${picked[1].title} (chart #${picked[1].pos}, Deezer ${picked[1].rank})`,
    `      also: ${picked.slice(2).map((s) => `${s.artist} – ${s.title}`).join(" · ")}`,
  );
}
writeJson("../output/rounds-world.json", rounds);
fs.writeFileSync("data/report.txt", report.join("\n"));
console.log(`${rounds.length} rounds (${rounds[0]?.year}–${rounds.at(-1)?.year}) → output/rounds-world.json, report in world/data/report.txt`);
