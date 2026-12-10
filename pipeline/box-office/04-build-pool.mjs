// Step 4: the 300 best-known films with their worldwide revenue → output/movies.json (npm run db:seed)
import "./run-here.mjs";
import { readJson, writeJson } from "../lib.mjs";

const POOL_SIZE = 300;
/** Slovak titles that TMDB doesn't have or has in Czech / cut off; null titles show the English one. */
const SLOVAK = {
  "Dead Poets Society": "Spoločnosť mŕtvych básnikov",
  "Ferris Bueller's Day Off": "Voľný deň Ferrisa Buellera",
  "Harry Potter and the Deathly Hallows – Part 1": "Harry Potter a Dary smrti – 1. časť",
  "Harry Potter and the Deathly Hallows – Part 2": "Harry Potter a Dary smrti – 2. časť",
  "Mission: Impossible – Dead Reckoning Part One": "Mission: Impossible – Odplata: Prvá časť",
  "The Super Mario Bros. Movie": "Super Mario Bros. vo filme",
};
const films = readJson("data/films.json");
const details = readJson("data/details.json");
const tmdb = readJson("data/tmdb.json");

const seen = new Set();
const movies = [];
for (const f of films) {
  const d = details[f.page];
  const t = tmdb[d.tmdb];
  if (seen.has(d.id)) continue;
  seen.add(d.id);
  // Wikipedia's total is sourced; TMDB's is sometimes US-only for old films
  const revenue = d.worldwide ?? t.revenue;
  movies.push({
    id: d.id, title: f.title, titleSk: SLOVAK[f.title] ?? t.titleSk?.replaceAll(" - ", " – ") ?? null, year: f.year, director: d.directors.join(" & "), cast: d.cast,
    tmdbId: d.tmdb, poster: t.poster, revenue, ratings: t.ratings,
  });
}
movies.sort((a, b) => b.ratings - a.ratings);
const pool = movies.slice(0, POOL_SIZE);
for (const m of pool) {
  const other = tmdb[m.tmdbId].revenue;
  if (!m.revenue) throw new Error(`${m.title}: no revenue`);
  if (!details[films.find((f) => details[f.page].id === m.id).page].worldwide) console.warn(`only TMDB revenue: ${m.title} ${m.revenue}`);
  else if (other && Math.abs(m.revenue / other - 1) > 0.1)
    console.warn(`differs: ${m.title} (${m.year}): Wikipedia ${(m.revenue / 1e6).toFixed(0)}M, TMDB ${(other / 1e6).toFixed(0)}M`);
}
writeJson("output/movies.json", pool);
console.log(`${pool.length} films, ${pool[0].title} … ${pool.at(-1).title}; ${pool.filter((m) => m.poster).length} posters`);
