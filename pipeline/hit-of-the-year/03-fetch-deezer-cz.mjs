import "./run-here.mjs";
import fs from "node:fs";
const artists = fs.readFileSync("artists-cz.txt","utf8").split("\n").map(s=>s.trim()).filter(Boolean);
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(u){ for(let i=0;i<5;i++){ const j=await (await fetch(u)).json(); if(!j.error) return j; await sleep(1500);} return {data:[]}; }
const out=[];
for (const name of artists) {
  const s = await get(`https://api.deezer.com/search/artist?q=${encodeURIComponent(name)}&limit=10`);
  const cands = s.data.filter(a => norm(a.name) === norm(name)).sort((a,b)=>b.nb_fan-a.nb_fan);
  const a = cands[0];
  if (!a) { console.log("NOT FOUND:", name); continue; }
  const top = await get(`https://api.deezer.com/artist/${a.id}/top?limit=60`);
  for (const t of top.data) out.push({ artist: name, deezerArtistId: a.id, trackId: t.id, title: t.title_short||t.title, rank: t.rank, mainArtist: t.artist.name });
  console.log(name, a.nb_fan, top.data.slice(0,3).map(t=>t.title_short).join(" / "));
  await sleep(120);
}
fs.writeFileSync("data/deezer-cz.json", JSON.stringify(out,null,1));
