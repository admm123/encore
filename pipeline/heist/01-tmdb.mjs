// Step 1: every film with many ratings on TMDB, with all facts the questions need → data/tmdb.json (not in git)
// Needs a free key: TMDB_API_KEY in .env. Rerunning only fetches what is missing; delete the file for fresh data.
import "./run-here.mjs";
import { cached, sleep } from "../lib.mjs";

const MIN_RATINGS = 700;

const key = process.env.TMDB_API_KEY?.trim();
if (!key) throw new Error("TMDB_API_KEY is missing in .env");
const isToken = key.startsWith("eyJ");
async function tmdb(path, params = {}) {
  // the key is never printed: errors only show the path and the status
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.search = new URLSearchParams({ language: "en-US", ...params }).toString();
  if (!isToken) url.searchParams.set("api_key", key);
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, isToken ? { headers: { authorization: `Bearer ${key}` } } : undefined).catch(() => null);
    if (res?.ok) return res.json();
    if (res?.status === 401) throw new Error("TMDB says the key is not valid");
    if (attempt === 6) throw new Error(`${path}: TMDB answered ${res?.status ?? "nothing"}`);
    await sleep(1500 * attempt);
  }
}

const films = cached("data/tmdb.json");
const ids = new Set();
for (let page = 1, pages = 1; page <= pages; page++) {
  const list = await tmdb("/discover/movie", { "vote_count.gte": MIN_RATINGS, sort_by: "vote_count.desc", include_adult: "false", page });
  pages = Math.min(list.total_pages, 500);
  for (const f of list.results) ids.add(f.id);
}
console.log(`${ids.size} films with at least ${MIN_RATINGS} ratings`);

const title = (film, language) => film.translations.translations.find((t) => t.iso_639_1 === language)?.data.title?.trim() || null;
async function fetchFilm(id) {
  const f = await tmdb(`/movie/${id}`, { append_to_response: "credits,keywords,translations,external_ids" });
  return {
    title: f.title, titleSk: title(f, "sk"), titleCs: title(f, "cs"), original: f.original_title, language: f.original_language,
    date: f.release_date, runtime: f.runtime, genres: f.genres.map((g) => g.name), countries: f.origin_country ?? [],
    collection: f.belongs_to_collection && { id: f.belongs_to_collection.id, name: f.belongs_to_collection.name },
    directors: f.credits.crew.filter((c) => c.job === "Director").map((c) => [c.id, c.name]),
    cast: f.credits.cast.slice(0, 40).map((c) => [c.id, c.name]),
    companies: f.production_companies.map((c) => c.name), overview: f.overview,
    keywords: f.keywords.keywords.map((k) => k.name),
    poster: f.poster_path, ratings: f.vote_count, score: f.vote_average, revenue: f.revenue, budget: f.budget, wikidata: f.external_ids.wikidata_id,
  };
}
const todo = [...ids].filter((id) => !films.peek(id));
let done = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let id; (id = todo.shift()); ) {
    await films.get(id, () => fetchFilm(id));
    if (++done % 1000 === 0) console.log(`${done} fetched`);
  }
}));
films.save();
