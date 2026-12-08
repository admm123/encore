import "./run-here.mjs";
import fs from "node:fs";
// artist -> a known song, to resolve the correct Deezer artist id
const seeds = {
  "Modus": "Úsmev Modus", "Elán": "Elán Kaskadér", "Collegium Musicum": "Collegium Musicum Hommage a J.S. Bach",
  "No Name": "No Name Žily", "Misha": "Misha Colors in my life", "Kristína": "Kristína Horehronie",
  "Ego": "Ego Žijeme len raz", "Tina": "Tina Viem že povieš áno", "Peter Nagy": "Peter Nagy Kristína",
  "Gladiator": "Gladiator Sme vojaci", "Peter Pann": "Peter Pann Kali", "Fermáta": "Fermáta Huascaran",
  "Elefteriadu": "Elefteriadu To všetko bolo včera", "Martin Ďurinda": "Nekonečná pieseň Tublatanka",
  "Eva Máziková": "Máziková Krédo", "Laci Strike": "Laci Strike Iba ty", "Jozef Vajda": "Jozef Vajda",
  "Peha": "Peha Renesancia", "Jožo Ráž": "Elán Láska moja",
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async u => (await fetch(u)).json();
const d = JSON.parse(fs.readFileSync("data/deezer-sk.json"));
const out = d.filter(t => !(t.artist in seeds));
for (const [name, q] of Object.entries(seeds)) {
  const s = await get(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=5`);
  const t0 = s.data?.[0];
  if (!t0) { console.log("none", name); continue; }
  const aid = t0.artist.id;
  console.log(name, "=>", t0.artist.name, aid, "|", t0.title);
  const top = await get(`https://api.deezer.com/artist/${aid}/top?limit=80`);
  for (const t of top.data || []) out.push({ artist: t0.artist.name, deezerArtistId: aid, trackId: t.id,
    title: t.title_short || t.title, rank: t.rank, albumId: t.album.id, contributors: [] });
  await sleep(150);
}
fs.writeFileSync("data/deezer-sk.json", JSON.stringify(out, null, 1));
