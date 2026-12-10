# Box Office: data

About 300 well-known films with their worldwide revenue. Run from anywhere:

| Step | What |
| --- | --- |
| `01-wikipedia.mjs` | candidates: the 10 highest-grossing films of each year since 1970 ("*year* in film") |
| `02-details.mjs` | director, stars, worldwide revenue (Wikipedia infobox), TMDB id (Wikidata) |
| `03-tmdb.mjs` | Slovak title, poster and number of ratings; needs a free `TMDB_API_KEY` in `.env` |
| `04-build-pool.mjs` | keeps the 300 films with the most TMDB ratings → `output/movies.json`, loaded by `npm run db:seed` |

`npm run pipeline:movies` runs steps 3 and 4. TMDB allows keeping its data for 6 months: rerun it now and then.

- **How well known** a film is = how many people rated it on TMDB. Change `POOL_SIZE` in step 4 for a bigger or smaller pool.
- **Revenue** is the worldwide total of all releases, not adjusted for inflation.
- **A new year:** raise `LAST_YEAR` in step 1 and run all steps.
