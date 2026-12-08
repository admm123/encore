// Step 3: original release year for each pool song from MusicBrainz (first-release-date of the recording)
import "./run-here.mjs";
import fs from "node:fs";
const UA = "CzSkHitsGame/0.1 (local hobby project)";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]/g, "");
async function mb(path) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch("https://musicbrainz.org/ws/2/" + path + (path.includes("?") ? "&" : "?") + "fmt=json", { headers: { "User-Agent": UA } });
    await sleep(1100);
    if (r.ok) return r.json();
  }
  return null;
}
const pool = JSON.parse(fs.readFileSync("data/pool.json"));
const cacheFile = "data/musicbrainz-cache.json";
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile)) : {};
const artists = [...new Set(pool.map(s => s.artist))];
for (const name of artists) {
  if (cache[name]) continue;
  const res = await mb(`artist?query=${encodeURIComponent(`artist:"${name}"`)}&limit=10`);
  const cands = (res?.artists || []).filter(a => norm(a.name) === norm(name) || (a.aliases||[]).some(al => norm(al.name) === norm(name)));
  const a = cands.find(a => ["SK","CZ","XC"].includes(a.country) || /slova|czech|prague|bratislav/i.test(JSON.stringify(a.area||{})+JSON.stringify(a["begin-area"]||{}))) || null;
  if (!a) { cache[name] = { id: null, recs: {} }; console.log("no MB artist:", name); continue; }
  const recs = {};
  for (let off = 0; off < 300; off += 100) {
    const r = await mb(`recording?query=${encodeURIComponent(`arid:${a.id}`)}&limit=100&offset=${off}`);
    if (!r?.recordings?.length) break;
    for (const rec of r.recordings) {
      const y = rec["first-release-date"]?.slice(0, 4); if (!y) continue;
      const k = norm(rec.title); if (!recs[k] || recs[k] > y) recs[k] = y;
    }
    if (off + 100 >= r.count) break;
  }
  cache[name] = { id: a.id, recs };
  console.log(name, Object.keys(recs).length);
  fs.writeFileSync(cacheFile, JSON.stringify(cache));
}
let found = 0;
for (const s of pool) {
  const recs = cache[s.artist]?.recs || {};
  s.year = recs[norm(s.title)] ? +recs[norm(s.title)] : null;
  // also check other artists (duets credited elsewhere)
  for (const c of Object.values(cache)) { const y = c.recs?.[norm(s.title)]; if (y && s.year && +y < s.year && Math.abs(+y - s.year) < 15) {} }
  if (s.year) found++;
}
fs.writeFileSync("data/pool.json", JSON.stringify(pool, null, 1));
console.log("years found", found, "/", pool.length);
