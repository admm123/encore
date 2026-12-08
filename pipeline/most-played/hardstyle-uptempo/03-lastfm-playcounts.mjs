// Step 3: real play counts from Last.fm (track.getInfo) for the most popular songs.
// Needs LASTFM_API_KEY in the project's .env (free: https://www.last.fm/api/account/create).
// Without a key this step does nothing and the game ranks songs by Deezer popularity.
import "./run-here.mjs";
import { cached, readJson, sleep } from "../lib.mjs";

const LOOKUPS = 5000; // songs to look up, most popular first (the rest are too obscure for the game)

try {
  process.loadEnvFile("../../../.env");
} catch {}
const key = process.env.LASTFM_API_KEY;
if (!key) {
  console.log("LASTFM_API_KEY not set in .env: skipping Last.fm (songs will be ranked by Deezer popularity)");
  process.exit(0);
}

const tracks = readJson("data/tracks.json", []).slice(0, LOOKUPS);
const cache = cached("data/lastfm.json");
let last = 0;
let found = 0;
for (const [i, t] of tracks.entries()) {
  const mainArtist = t.artist.split(" & ")[0];
  const info = await cache.get(String(t.id), async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const wait = last + 220 - Date.now(); // Last.fm asks for at most ~5 requests per second
      if (wait > 0) await sleep(wait);
      last = Date.now();
      const url = new URL("https://ws.audioscrobbler.com/2.0/");
      url.search = new URLSearchParams({ method: "track.getInfo", api_key: key, artist: mainArtist, track: t.title, autocorrect: "1", format: "json" }).toString();
      try {
        const json = await (await fetch(url)).json();
        if (json.error === 6) return null; // track not known to Last.fm
        if (json.error) throw new Error(json.message);
        return { plays: Number(json.track.playcount), listeners: Number(json.track.listeners), name: json.track.name, artist: json.track.artist?.name };
      } catch (e) {
        if (String(e.message).includes("Invalid API key")) throw e;
        await sleep(2000 * (attempt + 1));
      }
    }
    return null;
  });
  if (info?.plays) found++;
  if ((i + 1) % 250 === 0) console.log(`${i + 1}/${tracks.length} looked up, ${found} with play counts`);
}
cache.save();
console.log(`done: ${found}/${tracks.length} songs have Last.fm play counts`);
