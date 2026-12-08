// Step 2c: artists with German careers (Gott, Neckář, ...) — make sure we use the Czech/Slovak recording.
// Checks each song's Deezer album label; German releases get swapped for a Czech label version, or dropped.
import "./run-here.mjs";
import fs from "node:fs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
const ARTISTS = ["Karel Gott", "Václav Neckář", "Helena Vondráčková", "Darina Rolincová", "Dara Rolins", "Hana Zagorová", "Jiří Korn", "Petra Janů", "Lucie Bílá", "Olympic", "Marika Gombitová"];
const GERMAN = /polydor|amiga|electrola|ariola|bellaphon|koch|teldec|hansa|polyphon|germany|gmbh|deutsch|tyrolis|mcp|da music|telamo|monopol|white records/i;
const GERMAN_ALBUM = /\b(die|der|das|und|jahre|grössten|größten|liebe|lieder|meine|seine|ich|wer|nacht|schlager|weihnacht|von|mit|zum|seine)\b/i;
const CZECH_LABEL = /supraphon|bonton|panton|opus|multisonic|popron|b&m|monitor|universal music s\.r\.o|universal music czech|sony music czech|warner music czech|česk|slovak|tommü|musicom|forza|venkow/i;
const get = async u => { for (let i = 0; i < 5; i++) { const j = await (await fetch(u)).json(); if (!j.error) return j; await sleep(1200); } return null; };
const albumCache = new Map();
async function album(id) { if (!albumCache.has(id)) { albumCache.set(id, await get(`https://api.deezer.com/album/${id}`)); await sleep(90); } return albumCache.get(id); }
const isGerman = a => a && (GERMAN.test(a.label || "") || GERMAN_ALBUM.test(a.title || ""));

const pool = JSON.parse(fs.readFileSync("data/pool.json"));
let swapped = 0, dropped = 0;
for (const s of pool.filter(s => ARTISTS.includes(s.artist) && s.year)) {
  const t = await get(`https://api.deezer.com/track/${s.trackId}`); await sleep(90);
  const a = t && await album(t.album.id);
  if (!isGerman(a)) continue;
  // look for the same song on a Czech/Slovak label
  const r = await get(`https://api.deezer.com/search/track?q=${encodeURIComponent(s.artist + " " + s.title)}&limit=25`); await sleep(90);
  let alt = null;
  for (const c of r?.data || []) {
    if (norm(c.title_short) !== norm(s.title) || norm(c.artist.name) !== norm(s.artist) || !c.preview) continue;
    const ca = await album(c.album.id);
    if (ca && !isGerman(ca) && CZECH_LABEL.test(ca.label || "")) { alt = c; break; }
  }
  if (alt) { console.log("swap ", s.artist, "|", s.title, "|", a.title, "->", alt.album.title); s.trackId = alt.id; swapped++; }
  else { console.log("drop ", s.artist, "|", s.title, "|", a.title, "/", a.label); s.year = null; dropped++; }
}
fs.writeFileSync("data/pool.json", JSON.stringify(pool, null, 1));
console.log("swapped", swapped, "dropped", dropped);
