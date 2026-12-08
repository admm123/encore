// Step 2: find every chart song on Deezer: its id, today's popularity (rank) and a preview.
// Takes the original recording: live versions, remixes, karaoke, covers and re-recordings are
// left out; of the matches left, the most popular one wins. → data/deezer.json
import "./run-here.mjs";
import { cached, deezer, norm, readJson, writeJson } from "../../lib.mjs";

const chart = readJson("data/billboard.json", []);
const searchCache = cached("data/deezer-search.json");

const NOT_ORIGINAL = /\b(live|karaoke|instrumental|remix|rmx|cover|tribute|re-?recorded|acoustic|sped up|slowed|8-bit|lullaby|made famous|in the style|originally performed|workout|piano version)\b/i;
/** "Paul McCartney and Michael Jackson" → "Paul McCartney" (the first credited artist) */
const mainArtist = (a) => a.split(/\s+(?:featuring|feat\.?|ft\.?|with|and|&|x|vs\.?|duet with)\s+|,\s*|\s+\/\s+/i)[0].trim();
const titleKey = (t) => norm(t.replace(/\s*[([].*?[)\]]/g, "").split(" / ")[0]);

const found = {};
let done = 0;
for (const song of chart) {
  const key = `${song.artist} — ${song.title}`;
  const artist = mainArtist(song.artist);
  const title = song.title.split(" / ")[0]; // double A-sides: the first song
  const results = await searchCache.get(key, async () => {
    const q = `artist:"${artist}" track:"${title.replace(/"/g, "")}"`;
    let data = (await deezer(`/search?q=${encodeURIComponent(q)}&limit=25`))?.data ?? [];
    // a strict search finds nothing for some old credits: try a loose one
    if (!data.length) data = (await deezer(`/search?q=${encodeURIComponent(`${artist} ${title}`)}&limit=25`))?.data ?? [];
    return data.map((t) => ({
      id: t.id,
      title: t.title,
      artist: t.artist?.name ?? "",
      rank: t.rank,
      preview: !!t.preview,
      album: t.album?.title ?? "",
    }));
  });
  const want = titleKey(title);
  const matches = results
    .filter((t) => t.preview)
    .filter((t) => titleKey(t.title) === want || titleKey(t.title).startsWith(want))
    .filter((t) => norm(t.artist) === norm(artist) || norm(t.artist).includes(norm(artist)) || norm(artist).includes(norm(t.artist)))
    .filter((t) => !NOT_ORIGINAL.test(t.title) && !NOT_ORIGINAL.test(t.album));
  const best = matches.sort((a, b) => b.rank - a.rank)[0];
  if (best) found[key] = { ...song, deezerId: best.id, deezerTitle: best.title, deezerArtist: best.artist, rank: best.rank };
  if (++done % 500 === 0) console.log(`${done}/${chart.length}, found ${Object.keys(found).length}`);
}
searchCache.save();
writeJson("data/deezer.json", Object.values(found));
console.log(`found on Deezer: ${Object.keys(found).length}/${chart.length}`);
