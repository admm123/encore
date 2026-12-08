// merge Czech list into pool.json
import fs from "node:fs";
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const BAD = new Set(["Sebastian","Lenny","Jelen","Tomáš Botló","Albert Černý","Hugo Toxxx","Lucie Redlová","Lucie Černíková","Oceán","Precedens","Pavel Horňák"]);
const SKIP_TITLE = /vánoc|vanoc|vianoc|ježíš|jezis|betlehem|christmas|sníh|snih|sneh|koled|tichá noc|bílé vánoce|půlnoční|pulnocni|ave maria|alle jahre|remix|rmx|live|mix\b|medley|\bpt\.|instrument|tribute|\(feat\. .*rmx/i;
const clean = t => t.replace(/\s*[\(\[].*?(remaster|live|version|verze|radio|edit|acoustic|unplugged|bonus|\d{4}).*?[\)\]]/gi, "").trim();
const pool = JSON.parse(fs.readFileSync("data/pool.json"));
pool.forEach(s => s.country = "SK");
const keys = new Set(pool.map(s => norm(s.artist)+"|"+norm(s.title)));
const titleKeys = new Map(pool.map(s => [norm(s.title), s]));
for (const t of JSON.parse(fs.readFileSync("data/deezer-cz.json"))) {
  if (BAD.has(t.artist)) continue;
  const title = clean(t.title); if (!title || SKIP_TITLE.test(title)) continue;
  if (/[äöüßőű]|ł|ę|ą|ż|ś|ć|ń/i.test(title)) continue; // skip German/Polish/Hungarian titles
  const k = norm(t.artist)+"|"+norm(title); if (keys.has(k)) continue;
  keys.add(k); pool.push({ artist: t.artist, title, rank: t.rank, trackId: t.trackId, country: "CZ" });
}
// dedupe same song credited to two artists (duets): keep higher rank
const best = new Map();
for (const s of pool) { const k = norm(s.title); const p = best.get(k); if (!p || p.rank < s.rank) best.set(k, s); }
const out = [...best.values()].sort((a,b)=>b.rank-a.rank);
fs.writeFileSync("data/pool.json", JSON.stringify(out,null,1));
console.log("pool", out.length, "SK", out.filter(s=>s.country==="SK").length, "CZ", out.filter(s=>s.country==="CZ").length);
