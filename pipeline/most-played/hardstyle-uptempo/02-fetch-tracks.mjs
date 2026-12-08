// Step 2: top tracks of every accepted artist from Deezer (popularity "rank" + 30 s preview).
// One entry per song: radio/extended/original versions and collabs listed under several
// artists are merged (the most popular version wins). Remixes, bootlegs, live and mixed
// versions are left out, and so is anything without a preview.
import "./run-here.mjs";
import { cached, deezer, norm, readJson, writeJson } from "../../lib.mjs";

const TOP_PER_ARTIST = 50;
const SKIP = /\b(remix|rmx|bootleg|rework|re-?edit|live|mixed|mix cut|continuous|intro|outro|instrumental|acapella|a capella|karaoke|cover|sped up|slowed|nightcore)\b/i;
const VERSION_NOISE = /\((radio|extended|original|club|pro|short|single|album)?\s*(mix|edit|version)\)|\((radio|extended)\)|\s-\s(radio|extended|original)\s(mix|edit)$/gi;

// Artists whose popular songs today are a different genre: they help the genre check in step 1,
// but their songs aren't used (Showtek's top tracks are EDM, not their early hardstyle).
const NO_SONGS_FROM = new Set(["Showtek"].map(norm));

// One artist with two Deezer profiles: songs of the alias are counted as the main profile's
// (so the artist shows under one name and never twice in the same round). Deezer artist ids.
const ALIASES = {
  198838: { id: 310392, name: "Dj Isaac" }, // "IsaAc"
  158943: { id: 190662, name: "MAD DOG" }, // "DJ MAD DOG"
  873939: { id: 535246, name: "Dr. Rude" }, // "DR Rude"
  158924: { id: 184138, name: "Promo" }, // "Dj Promo"
};
const unalias = (c) => ALIASES[c.id] ?? c;

const artists = readJson("data/artists.json", []);
const accepted = new Set(artists.map((a) => a.id));
const topCache = cached("data/deezer-top.json");

const songs = new Map(); // key -> song
let raw = 0;
for (const a of artists) {
  const tracks = await topCache.get(String(a.id), async () =>
    ((await deezer(`/artist/${a.id}/top?limit=${TOP_PER_ARTIST}`))?.data ?? []).map((t) => ({
      id: t.id,
      title: t.title,
      titleShort: t.title_short,
      version: t.title_version ?? "",
      rank: t.rank,
      preview: !!t.preview,
      readable: t.readable,
      artists: (t.contributors ?? [t.artist]).map((c) => ({ id: c.id, name: c.name })),
      album: t.album?.title ?? "",
    })),
  );
  if (NO_SONGS_FROM.has(norm(a.name))) continue;
  for (const original of tracks) {
    raw++;
    // same artist under two profiles in one song (e.g. "MAD DOG & DJ MAD DOG") → once
    const credited = original.artists.map(unalias).filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i);
    const t = { ...original, artists: credited };
    if (!t.preview || t.readable === false) continue;
    // the main (first) artist must be a hardstyle/uptempo artist, not a pop act featuring one
    if (!accepted.has(t.artists[0].id) || NO_SONGS_FROM.has(norm(t.artists[0].name))) continue;
    if (SKIP.test(t.title) || SKIP.test(t.version)) continue;
    const base = t.titleShort.replace(VERSION_NOISE, "").replace(/\s*\((feat|ft)\.?[^)]*\)/i, "").trim();
    const artistIds = [...new Set(t.artists.map((c) => c.id))].sort((x, y) => x - y);
    // songs by any of the same artists with the same base title are one song
    const key = norm(base) + "|" + artistIds.filter((id) => accepted.has(id)).join(",");
    const prev = songs.get(key);
    if (!prev || t.rank > prev.rank) {
      songs.set(key, {
        id: t.id,
        title: base,
        artist: t.artists.slice(0, 3).map((c) => c.name).join(" & "),
        artistIds,
        rank: t.rank,
      });
    }
  }
}
topCache.save();

const out = [...songs.values()].sort((x, y) => y.rank - x.rank);
writeJson("data/tracks.json", out);
console.log("artists", artists.length, "| tracks seen", raw, "| songs kept", out.length);
console.log("top 10:\n" + out.slice(0, 10).map((s) => `  ${s.rank}  ${s.artist} – ${s.title}`).join("\n"));
