# Blockbuster of the Year: data

The 10 highest-grossing films of every year since 1970. Run from anywhere:

| Step | What |
| --- | --- |
| `01-wikipedia.mjs` | the "Highest-grossing films" table of each "*year* in film" page |
| `02-people.mjs` | director and stars (Wikipedia infobox), TMDB id (Wikidata) |
| `03-tmdb-posters.mjs` | posters; optional, needs a free `TMDB_API_KEY` in `.env` (short key or long token) |
| `04-build-rounds.mjs` | `output/rounds.json`, loaded by `npm run db:seed` |

`npm run pipeline:movies` runs steps 3 and 4 (after adding the TMDB key).

What the money means (`scope`): 1970–76 distributor rentals in the US, 1977–87 US box office,
from 1988 worldwide box office. Within a year all films use the same measure, not adjusted for inflation.
A new year: raise `LAST_YEAR` in step 1 and run all steps.
