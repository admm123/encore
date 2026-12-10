// Step 4: everything together → output/rounds.json (loaded by npm run db:seed)
import "./run-here.mjs";
import { readJson, writeJson } from "../lib.mjs";

const films = readJson("data/films.json");
const details = readJson("data/details.json");
const posters = readJson("data/posters.json", {});

const rounds = [];
for (const year of [...new Set(films.map((f) => f.year))]) {
  const ranked = films.filter((f) => f.year === year).sort((a, b) => b.gross - a.gross);
  const ids = new Set(ranked.map((f) => details[f.page].id));
  if (ranked.length !== 10 || ids.size !== 10) throw new Error(`${year}: ${ids.size} different films`);
  if (ranked[0].gross === ranked[1].gross || ranked[1].gross === ranked[2].gross) throw new Error(`${year}: tie at the top`);
  rounds.push({
    year,
    scope: ranked[0].scope, // "us-rentals" | "us" | "worldwide"
    movies: ranked.map((f) => {
      const d = details[f.page];
      return {
        id: d.id, title: f.title, director: d.directors.join(" & "), cast: d.cast,
        tmdbId: d.tmdb, poster: posters[d.tmdb] ?? null, gross: f.gross,
      };
    }),
  });
}
writeJson("output/rounds.json", rounds);
const all = rounds.flatMap((r) => r.movies);
console.log(`${rounds.length} years, ${all.length} films, ${all.filter((m) => m.poster).length} posters`);
