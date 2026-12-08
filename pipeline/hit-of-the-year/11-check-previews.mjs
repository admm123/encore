// Verify every song in the game has a playable Deezer preview
import "./run-here.mjs";
const OUTPUT = "../../src/games/hit-of-the-year/data/rounds-cz-sk.json";
import fs from "node:fs";
const rounds = JSON.parse(fs.readFileSync(OUTPUT));
const ids = rounds.flatMap(r => r.songs.map(s => ({ ...s, year: r.year, hit: s.id === r.hitId })));
const bad = [];
for (let i = 0; i < ids.length; i += 10) {
  await Promise.all(ids.slice(i, i + 10).map(async s => {
    const t = await (await fetch(`https://api.deezer.com/track/${s.id}`)).json();
    if (t.error || !t.preview) bad.push(s);
  }));
  await new Promise(r => setTimeout(r, 1100));
}
console.log("songs", ids.length, "without preview", bad.length);
for (const s of bad) console.log(s.year, s.hit ? "HIT" : "", s.artist, "-", s.title);
