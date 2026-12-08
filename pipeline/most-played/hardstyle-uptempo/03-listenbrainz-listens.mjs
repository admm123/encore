// Step 3: real play counts from ListenBrainz (free and open, no key needed).
//
// ListenBrainz counts listens per MusicBrainz recording, so each song is first matched to
// MusicBrainz: by ISRC (Deezer gives it, exact) and, for songs MusicBrainz doesn't know by
// ISRC, by artist + title search. All versions found (radio edit, extended mix, …) are summed,
// because the game asks which *song* is played the most. Everything is cached in data/, so a
// rerun only does new songs. MusicBrainz allows 1 request per second: the first run takes ~30 min.
import "./run-here.mjs";
import { cached, deezer, norm, readJson, sleep, writeJson } from "../../lib.mjs";

const LOOKUPS = 4000; // the game's pool (step 4) uses the 4,000 most popular songs
const ISRC_BATCH = 20;
const UA = "encore-pipeline/0.1 (personal music quiz project)";

const tracks = readJson("data/tracks.json", []).slice(0, LOOKUPS);
const isrcCache = cached("data/deezer-isrc.json");
const mbIsrcCache = cached("data/musicbrainz-isrc.json");
const mbNameCache = cached("data/musicbrainz-name.json");
const listensCache = cached("data/listenbrainz-listens.json");

let lastMb = 0;
async function musicbrainz(query) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const wait = lastMb + 1100 - Date.now();
    if (wait > 0) await sleep(wait);
    lastMb = Date.now();
    try {
      const url = new URL("https://musicbrainz.org/ws/2/recording");
      url.search = new URLSearchParams({ query, fmt: "json", limit: "100" }).toString();
      const res = await fetch(url, { headers: { "user-agent": UA } });
      if (res.ok) return (await res.json()).recordings ?? [];
    } catch {}
    await sleep(2000 * (attempt + 1)); // "server busy" / rate limited
  }
  throw new Error("musicbrainz failed: " + query.slice(0, 80));
}

const lucene = (s) => s.replace(/([+\-&|!(){}[\]^"~*?:\\/])/g, "\\$1");
const baseTitle = (t) => t.replace(/\s*[([].*?[)\]]/g, "").replace(/\s+-\s+.*$/, "").trim();
const mainArtist = (t) => t.artist.split(" & ")[0];

// 1) ISRC of every song (Deezer)
for (const [i, t] of tracks.entries()) {
  await isrcCache.get(String(t.id), async () => (await deezer(`/track/${t.id}`))?.isrc ?? null);
  if ((i + 1) % 500 === 0) console.log(`ISRCs: ${i + 1}/${tracks.length}`);
}
isrcCache.save();
const isrcOf = (t) => isrcCache.peek(String(t.id)) ?? null;

// 2) MusicBrainz recordings by ISRC, in batches
const pending = [...new Set(tracks.map(isrcOf).filter((isrc) => isrc && mbIsrcCache.peek(isrc) === undefined))];
for (let i = 0; i < pending.length; i += ISRC_BATCH) {
  const batch = pending.slice(i, i + ISRC_BATCH);
  const recordings = await musicbrainz(batch.map((x) => `isrc:${x}`).join(" OR "));
  for (const isrc of batch) mbIsrcCache.set(isrc, recordings.filter((r) => r.isrcs?.includes(isrc)).map((r) => r.id));
  if ((i / ISRC_BATCH) % 25 === 0) console.log(`MusicBrainz by ISRC: ${i + batch.length}/${pending.length}`);
}
mbIsrcCache.save();

// 3) songs without an ISRC match: search by main artist + title, 10 songs per request.
//    A version counts when its title (without brackets) and an artist match exactly.
const NAME_BATCH = 10;
const unmatched = tracks.filter((t) => {
  const isrc = isrcOf(t);
  return !(isrc && (mbIsrcCache.peek(isrc) ?? []).length) && mbNameCache.peek(String(t.id)) === undefined;
});
const titleOf = (t) => baseTitle(t.title) || t.title;
for (let i = 0; i < unmatched.length; i += NAME_BATCH) {
  const batch = unmatched.slice(i, i + NAME_BATCH);
  const recordings = await musicbrainz(
    batch.map((t) => `(recording:"${lucene(titleOf(t))}" AND artist:"${lucene(mainArtist(t))}")`).join(" OR "),
  );
  for (const t of batch) {
    const artist = norm(mainArtist(t));
    const ids = recordings
      .filter((r) => norm(baseTitle(r.title)) === norm(titleOf(t)))
      .filter((r) => r["artist-credit"]?.some((c) => norm(c.name) === artist || norm(c.artist?.name ?? "") === artist))
      .map((r) => r.id);
    mbNameCache.set(String(t.id), ids);
  }
  if ((i / NAME_BATCH) % 20 === 0) console.log(`MusicBrainz by name: ${i + batch.length}/${unmatched.length}`);
}
mbNameCache.save();

// 4) listens per recording from ListenBrainz, summed per song
const mbidsOf = async (t) => {
  const isrc = isrcOf(t);
  const ids = [...(isrc ? mbIsrcCache.peek(isrc) ?? [] : []), ...(mbNameCache.peek(String(t.id)) ?? [])];
  return [...new Set(ids)];
};
const allMbids = [];
for (const t of tracks) for (const id of await mbidsOf(t)) if (listensCache.peek(id) === undefined) allMbids.push(id);
for (let i = 0; i < allMbids.length; i += 100) {
  const batch = [...new Set(allMbids.slice(i, i + 100))];
  for (let attempt = 0; ; attempt++) {
    const res = await fetch("https://api.listenbrainz.org/1/popularity/recording", {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": UA },
      body: JSON.stringify({ recording_mbids: batch }),
    });
    if (res.ok) {
      for (const r of await res.json()) {
        listensCache.set(r.recording_mbid, { listens: r.total_listen_count ?? 0, listeners: r.total_user_count ?? 0 });
      }
      break;
    }
    if (attempt > 6) throw new Error("listenbrainz failed: " + res.status);
    await sleep(Number(res.headers.get("x-ratelimit-reset-in") ?? 5) * 1000 + 500);
  }
}
listensCache.save();

// per song: listens of all its recordings summed; listeners = the biggest version's
// (the same person may have played several versions, so those can't be summed)
let matched = 0;
const perSong = {};
for (const t of tracks) {
  const stats = (await mbidsOf(t)).map((id) => listensCache.peek(id)).filter(Boolean);
  if (stats.length) matched++;
  const listens = stats.reduce((sum, s) => sum + s.listens, 0);
  if (listens > 0) perSong[t.id] = { listens, listeners: Math.max(...stats.map((s) => s.listeners)) };
}
writeJson("data/listens.json", perSong);
const counted = Object.keys(perSong).length;
console.log(`done: ${matched}/${tracks.length} songs found on MusicBrainz, ${counted} have ListenBrainz listens`);
