// Step 3b: per-song MusicBrainz lookup for older artists whose big catalogues weren't fully scanned
import "./run-here.mjs";
import fs from "node:fs";
const UA = "CzSkHitsGame/0.1 (local hobby project)";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
const A = process.argv.slice(2).join(" ").split(",").map(s => s.trim());
const pool = JSON.parse(fs.readFileSync("data/pool.json"));
const todo = pool.filter(s => !s.year && A.includes(s.artist));
let found = 0;
for (const s of todo) {
  const title = s.title.replace(/\(.*?\)/g, "").replace(/"/g, "").trim();
  const q = `recording:"${title}" AND artist:"${s.artist}"`;
  let j = null;
  for (let i = 0; i < 4 && !j; i++) {
    const r = await fetch(`https://musicbrainz.org/ws/2/recording?query=${encodeURIComponent(q)}&limit=15&fmt=json`, { headers: { "User-Agent": UA } });
    await sleep(1100);
    if (r.ok) j = await r.json();
  }
  const years = (j?.recordings || [])
    .filter(r => norm(r.title) === norm(title) && (r["artist-credit"] || []).some(c => norm(c.name) === norm(s.artist) || norm(c.artist?.name || "") === norm(s.artist)))
    .map(r => +(r["first-release-date"] || "").slice(0, 4)).filter(Boolean);
  if (years.length) { s.year = Math.min(...years); found++; }
}
fs.writeFileSync("data/pool.json", JSON.stringify(pool, null, 1));
console.log("dated", found, "/", todo.length);
