// Step 2: clean the Deezer list into a song pool (+ extra 70s artists via track search)
import "./run-here.mjs";
import fs from "node:fs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const BAD_ARTISTS = new Set(["Budapest Symphony Orchestra","Misha","Twiggy","Karin Ann","Gleb","Pil C","Fermata","Senzus",
  "Kandráčovci","Peter Lipa","Kristína","Modus","Collegium Musicum","Peter Nagy","Martha Elefteriadu","Peter Pann","Prúdy","Marián Varga","Ivan Tásler","Jožo Ráž"]);
const SKIP_TITLE = /vianoc|viano|ježiš|jezis|betlehem|christmas|sneh|snez|koled|tichá noc|ticha noc|pastier|pastusk|radujeme|nesiem vám|nesiem vam|stastne a vesele|nádej vianoc|hymna|remix|rmx|instrument|tribute|live|naživo|mix\b|zmes|medley|\bpt\.|part i|sonate|concerto|lieder|op\. ?\d/i;
const clean = t => t.replace(/\s*[\(\[].*?(remaster|live|version|verzia|radio|edit|acoustic|unplugged|bonus|\d{4}).*?[\)\]]/gi, "").trim();
const songs = new Map();
function add(artist, title, rank, trackId) {
  title = clean(title); if (!title || SKIP_TITLE.test(title)) return;
  const k = norm(artist) + "|" + norm(title);
  const prev = songs.get(k); if (!prev || prev.rank < rank) songs.set(k, { artist, title, rank, trackId });
}
for (const t of JSON.parse(fs.readFileSync("data/deezer-sk.json"))) if (!BAD_ARTISTS.has(t.artist)) add(t.artist, t.title, t.rank, t.trackId);
// Artists whose Deezer pages were wrong/missing: gather via track search, keep only exact artist name
const extra = { "Modus": ["Modus Úsmev","Modus Marika Gombitová","Modus Ján Lehotský","Modus Žbirka"],
  "Collegium Musicum": ["Collegium Musicum Hommage","Collegium Musicum Konvergencie","Collegium Musicum If You Want"],
  "Peter Nagy": ["Peter Nagy Indigo","Peter Nagy Poďme sa zachrániť","Peter Nagy Kristínka","Peter Nagy Láska je tu s vami"],
  "Martha Elefteriadu": ["Elefteriadu To všetko bolo včera"],
  "Eva Kostolányiová": ["Eva Kostolányiová"], "Eva Máziková": ["Eva Máziková"], "Jana Kocianová": ["Jana Kocianová"],
  "Marcela Laiferová": ["Marcela Laiferová"], "Peter Stasak": ["Peter Stašák"], "Pavol Hammel": ["Pavol Hammel","Prúdy Hammel"],
  "Karol Duchoň": ["Karol Duchoň"], "Lubomir Stankovsky": ["Ľubomír Stankovský"], "Darina Rolincová": ["Darina Rolincová"],
  "Elán": ["Elán Kaskadér","Elán Amnestia na neveru","Elán Detektívka","Elán Van Goghovo ucho","Elán Bosorka","Elán Hodina slovenčiny"],
  "Miroslav Žbirka": ["Miroslav Žbirka Katka","Miroslav Žbirka Nechodí","Miroslav Žbirka Klaun","Žbirka Love Song"],
  "Marika Gombitová": ["Marika Gombitová Dievča do dažďa","Marika Gombitová Chcem sa s tebou deliť","Gombitová Kufor a šál"],
  "Kristina": ["Kristína Horehronie","Kristína Pri oltári","Kristína V sieti"], "Tublatanka": ["Tublatanka Nekonečná pieseň"],
  "Jozef Ráž": [], "Robo Grigorov": ["Robo Grigorov Espresso Orient","Robo Grigorov Nohy"], "Banket": ["Banket Aj ty"],
  "Berco Balogh": ["Berco Balogh"], "Júlia Hečková": ["Júlia Hečková"], "Lojzo": ["Lojzo"], "Money Factor": ["Money Factor"],
};
for (const [artist, qs] of Object.entries(extra)) for (const q of qs) {
  const r = await (await fetch(`https://api.deezer.com/search/track?q=${encodeURIComponent(q)}&limit=60`)).json();
  for (const t of r.data || []) if (norm(t.artist.name) === norm(artist)) add(artist === "Peter Stasak" ? "Peter Stašák" : artist === "Lubomir Stankovsky" ? "Ľubomír Stankovský" : artist === "Kristina" ? "Kristína" : artist, t.title_short, t.rank, t.id);
  await sleep(150);
}
// unify a few artist spellings
for (const s of songs.values()) { if (s.artist === "Kristina") s.artist = "Kristína"; }
const out = [...songs.values()].sort((a, b) => b.rank - a.rank);
fs.writeFileSync("data/pool.json", JSON.stringify(out, null, 1));
console.log("pool size", out.length);
