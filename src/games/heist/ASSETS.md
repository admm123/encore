# The Heist: pictures and sounds

All files are stored on our own site (nothing is loaded from other servers). Checked 11 December 2026; the three sounds added later and the TMDB note on the same day.

## Photos (`public/images/heist/`)

| File               | Source                                                                                                                                                                                                                          | Licence                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vault-boxes.webp` | "University National Bank building - safe deposit boxes 01" by Joe Mabel, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:University_National_Bank_building_-_safe_deposit_boxes_01.jpg); darkened, tinted, blurred | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): credit + link shown in the game (`components/Credits.tsx`); our edited version is under the same licence |
| `getaway.webp`     | "Highway light trains at night" by Jamie Street (Unsplash), [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Highway_light_trains_at_night_(Unsplash).jpg>)                                                         | CC0                                                                                                                                                                       |

## The robber (`public/images/heist/robber/`)

The "Male person" from [Toon Characters](https://kenney.nl/assets/toon-characters) by Kenney (www.kenney.nl), CC0 (free for any use, credit not required). Poses converted to small WebP files; `flinch`, `handsUp` and `cuffed` are the pack's `hit`, `cheer0` and `behindBack` (the arrest).

## Music and sounds (`public/sounds/heist/`), all from [Mixkit](https://mixkit.co/)

Mixkit Stock Music Free License / Sound Effects Free License: free for personal and commercial projects, no credit required (we credit anyway).

| File          | Mixkit item                                     |
| ------------- | ----------------------------------------------- |
| `heist.mp3`   | music 680, "Epical Drums 05" by Grigoriy Nuzhny |
| `lock.mp3`    | sfx 2858, "Gear metallic lock sound"            |
| `door.mp3`    | sfx 1523, "Heavy sliding door"                  |
| `count.mp3`   | sfx 1053, "Ticking counter"                     |
| `cash.mp3`    | sfx 1989, "Money bag drop"                      |
| `tick.mp3`    | sfx 1059, "Tick tock clock close up"            |
| `wrong.mp3`   | sfx 2851, "Video game lock"                     |
| `alarm.mp3`   | sfx 990, "Vintage warning alarm"                |
| `siren.mp3`   | sfx 1641, "Police siren"                        |
| `getaway.mp3` | sfx 1538, "Fast car drive by"                   |
| `win.mp3`     | sfx 2000, "Melodic gold price"                  |
| `steps.mp3`   | sfx 1274, "Crunchy road fast walking loop"      |
| `whistle.mp3` | sfx 605, "Human whistle"                        |
| `slam.mp3`    | sfx 1564, "Car door slam"                       |

## Posters and film details

Posters and Slovak titles from [TMDB](https://www.themoviedb.org/) (API terms: non-commercial use, attribution; posters pass through our server, `src/app/api/movies/poster`). Earnings and film details from Wikipedia and Wikidata. Credited in the game (`components/Credits.tsx`); TMDB's logo and required sentence are in the site footer and on the Terms page.

The vault door, the whole street (town, park, river, suburbs, docks), the van, the police, the money bag and the ranking graph are drawn in code.
