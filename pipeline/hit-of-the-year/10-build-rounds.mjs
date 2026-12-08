// Step 4: build 10 songs per year (1970-2026) + the year's hit
import "./run-here.mjs";
const OUTPUT = "../../src/games/hit-of-the-year/data/rounds-cz-sk.json";
import fs from "node:fs";
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]/g, "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FIRST = 1970, LAST = 2026, PER_YEAR = 10, MAX_PER_ARTIST = 2;

// Documented year winners override the popularity pick:
//  - Bratislavská lýra gold (Slovak entries)    - Slávik "Hit roka" 2004-2012
const OVERRIDES = {
  1970: ["Olympic", "Dynamit"],            // Czech Radio "100 hits of the republic", 1970
  1974: ["Helena Vondráčková", "Malovaný džbánku"], // Bratislavská lýra gold 1974
  1975: ["Karol Duchoň", "Čardáš dvoch sŕdc"],
  1979: ["Marika Gombitová", "Vyznanie"],  // Bratislavská lýra 1979
  1980: ["Olympic", "Osmý den"],           // Czech Radio "100 hits of the republic", 1980
  1982: ["Petr Kotvald", "Bílá královna"], // best-selling Czechoslovak pop single
  1983: ["Miroslav Žbirka", "Biely kvet"],
  1977: ["Modus", "Úsmev"],
  1987: ["Vašo Patejdl", "Umenie žiť"],   // Bratislavská lýra gold 1987
  1978: ["Marika Gombitová", "Študentská láska"],
  2004: ["Elán", "Láska moja"],
  2005: ["Zuzana Smatanová", "Nech sa deje, čo sa má"],
  2006: ["Peter Cmorik", "Dážď"],
  2007: ["Peter Cmorik", "Nemusíš sa báť"],
  2008: ["Desmod", "Lavíny"],
  2009: ["Jana Kirschner", "Pokoj v duši"],
  2010: ["Kristína", "Horehronie"],
  2011: ["Dara Rolins", "Nebo, peklo, raj"],
  2012: ["Ego", "Žijeme len raz"],
};
// Manual year fixes where MusicBrainz only knows a later compilation date
const YEAR_FIX = JSON.parse(fs.existsSync("year-fixes.json") ? fs.readFileSync("year-fixes.json") : "{}");

const pool = JSON.parse(fs.readFileSync("data/pool.json"));
const fixes = new Map(Object.entries(YEAR_FIX).filter(([k]) => k.includes("|")).map(([k, v]) => [norm(k.split("|")[0]) + "|" + norm(k.split("|")[1]), v]));
let applied = 0;
for (const s of pool) {
  const fix = fixes.get(norm(s.artist) + "|" + norm(s.title));
  if (fix !== undefined) { s.year = fix; applied++; }
}
console.log("year fixes applied", applied, "/", fixes.size);
const used = new Set();
const key = s => norm(s.artist) + "|" + norm(s.title);
const rounds = [];

async function findOverride(artist, title) {
  let s = pool.find(p => norm(p.title) === norm(title) && (norm(p.artist).includes(norm(artist)) || norm(artist).includes(norm(p.artist))));
  if (s) return s;
  const r = await (await fetch(`https://api.deezer.com/search/track?q=${encodeURIComponent(artist + " " + title)}&limit=10`)).json();
  await sleep(200);
  const t = (r.data || []).find(t => norm(t.title_short).startsWith(norm(title).slice(0, 8)));
  if (!t) { console.warn("override not on Deezer:", artist, title); return null; }
  return { artist, title: t.title_short.replace(/\s*\(.*\)$/, ""), rank: t.rank, trackId: t.id, country: "SK" };
}

for (let y = FIRST; y <= LAST; y++) rounds.push({ year: y, songs: [], hit: null });
// 1) overrides
for (const r of rounds) {
  const o = OVERRIDES[r.year];
  if (!o) continue;
  const s = await findOverride(...o);
  if (s) { r.songs.push(s); r.hit = s; used.add(key(s)); used.add(norm(s.title)); }
}
const byRank = [...pool].filter(s => s.year).sort((a, b) => b.rank - a.rank);
function fill(r, maxDist) {
  for (let d = 0; d <= maxDist && r.songs.length < PER_YEAR; d++) {
    for (const s of byRank) {
      if (r.songs.length >= PER_YEAR) break;
      if (Math.abs(s.year - r.year) !== d) continue;
      if (used.has(key(s)) || used.has(norm(s.title))) continue;
      if (s.year < Math.min(1968, r.year - 7)) continue; // too old for this round
      if (s.artist === "Karel Kryl" && r.year > 1970) continue; // in exile & banned from 1969 on
      if (r.songs.filter(x => x.artist === s.artist).length >= MAX_PER_ARTIST) continue;
      r.songs.push({ ...s, offYear: d > 0 });
      used.add(key(s)); used.add(norm(s.title));
    }
  }
}
// 2) own-year songs first (all years), then widen to neighbouring years for thin years
for (const r of rounds) fill(r, 0);
for (const dist of [1, 2, 3, 5, 8, 10, 12]) for (const r of rounds) fill(r, dist);
// 3) hit = most streamed song released that exact year (unless overridden)
for (const r of rounds) {
  if (!r.hit) r.hit = [...r.songs].filter(s => !s.offYear).sort((a, b) => b.rank - a.rank)[0] || r.songs[0];
}
// 4) runner-up (worth half points in multiplayer) = most streamed of the other songs from that exact year
for (const r of rounds) {
  const others = r.songs.filter(s => s !== r.hit).sort((a, b) => b.rank - a.rank);
  r.runnerUp = others.find(s => !s.offYear) || others[0];
}
const out = rounds.map(r => ({
  year: r.year,
  hitId: r.hit.trackId,
  runnerUpId: r.runnerUp.trackId,
  songs: r.songs.map(s => ({ id: s.trackId, artist: s.artist, title: s.title, country: s.country })),
}));
fs.writeFileSync(OUTPUT, JSON.stringify(out, null, 1));
// readable report
const lines = rounds.map(r => `${r.year}  HIT: ${r.hit.artist} – ${r.hit.title}\n` +
  `        #2:   ${r.runnerUp.artist} – ${r.runnerUp.title}\n` +
  r.songs.filter(s => s !== r.hit && s !== r.runnerUp).map(s => `        ${s.offYear ? "~" + s.year : "     "} ${s.artist} – ${s.title}`).join("\n"));
fs.writeFileSync("data/report.txt", lines.join("\n"));
console.log("rounds", out.length, "short:", out.filter(r => r.songs.length < 10).map(r => r.year).join(",") || "none",
  "off-year fillers:", rounds.reduce((n, r) => n + r.songs.filter(s => s.offYear).length, 0));
