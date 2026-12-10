// Step 3: Slovak title, poster, number of ratings (= how well known a film is) and revenue from TMDB → data/tmdb.json
// Needs a free key: TMDB_API_KEY in .env (the short "API Key" or the long "Read Access Token").
import "./run-here.mjs";
import { readJson, sleep, writeJson } from "../lib.mjs";

const key = process.env.TMDB_API_KEY?.trim();
if (!key) throw new Error("TMDB_API_KEY is missing in .env");
const isToken = key.startsWith("eyJ");
const result = {};
for (const { tmdb: id } of Object.values(readJson("data/details.json"))) {
  // the key is never printed: errors only show the film and the status
  const url = new URL(`https://api.themoviedb.org/3/movie/${id}?language=en-US&append_to_response=translations`);
  if (!isToken) url.searchParams.set("api_key", key);
  const res = await fetch(url, isToken ? { headers: { authorization: `Bearer ${key}` } } : undefined);
  if (res.status === 401) throw new Error("TMDB says the key is not valid");
  if (!res.ok) throw new Error(`film ${id}: TMDB answered ${res.status}`);
  const film = await res.json();
  const slovak = film.translations.translations.find((t) => t.iso_639_1 === "sk")?.data.title?.trim();
  result[id] = { titleSk: slovak || null, poster: film.poster_path ?? null, ratings: film.vote_count, revenue: film.revenue || null };
  await sleep(40);
}
writeJson("data/tmdb.json", result);
console.log(`${Object.keys(result).length} films`);
