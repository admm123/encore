// Step 3 (optional): the poster of every film, from TMDB → data/posters.json
// Needs a free key: TMDB_API_KEY in .env (the short "API Key" or the long "Read Access Token"). Without it the game draws its own posters.
import "./run-here.mjs";
import { cached, readJson, sleep } from "../lib.mjs";

const key = process.env.TMDB_API_KEY?.trim();
if (!key) {
  console.log("no TMDB_API_KEY: skipped, the game draws its own posters");
  process.exit(0);
}
const isToken = key.startsWith("eyJ");
const details = readJson("data/details.json");
const posters = cached("data/posters.json"); // TMDB id → poster path
const ids = Object.values(details).map((d) => d.tmdb).filter((id) => id && !posters.peek(id));
for (const id of ids) {
  // the key is never printed: errors only show the film and the status
  const url = new URL(`https://api.themoviedb.org/3/movie/${id}?language=en-US`);
  if (!isToken) url.searchParams.set("api_key", key);
  const res = await fetch(url, isToken ? { headers: { authorization: `Bearer ${key}` } } : undefined);
  if (res.status === 401) throw new Error("TMDB says the key is not valid");
  if (res.ok) posters.set(id, (await res.json()).poster_path ?? null);
  else console.warn(`film ${id}: TMDB answered ${res.status}`);
  await sleep(40);
}
posters.save();
console.log(`${Object.values(details).filter((d) => posters.peek(d.tmdb)).length} posters`);
