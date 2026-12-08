// Step 1: for each Slovak artist, fetch their top tracks from Deezer (rank = popularity)
import fs from "node:fs";
const artists = fs.readFileSync(new URL("./artists.txt", import.meta.url), "utf8")
  .split("\n").map(s => s.trim()).filter(s => s && !s.startsWith("#"));
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url); const j = await r.json();
    if (!j.error) return j; await sleep(1500);
  }
  throw new Error("deezer failed " + url);
}
const out = [];
for (const name of artists) {
  const s = await get(`https://api.deezer.com/search/artist?q=${encodeURIComponent(name)}&limit=5`);
  const a = s.data.find(a => norm(a.name) === norm(name));
  if (!a) { console.error("NOT FOUND:", name, "|", s.data.map(x => x.name).join(", ")); continue; }
  const top = await get(`https://api.deezer.com/artist/${a.id}/top?limit=60`);
  for (const t of top.data) {
    out.push({ artist: name, deezerArtistId: a.id, trackId: t.id, title: t.title_short || t.title,
      rank: t.rank, albumId: t.album.id, contributors: (t.contributors||[]).map(c=>c.name) });
  }
  console.error(name, top.data.length);
  await sleep(120);
}
// album release dates
const albums = [...new Set(out.map(t => t.albumId))];
const albumDate = {};
for (const id of albums) {
  const al = await get(`https://api.deezer.com/album/${id}`);
  albumDate[id] = al.release_date; await sleep(80);
}
for (const t of out) t.albumDate = albumDate[t.albumId];
fs.writeFileSync(new URL("../data/deezer.json", import.meta.url), JSON.stringify(out, null, 1));
console.error("tracks:", out.length, "albums:", albums.length);
