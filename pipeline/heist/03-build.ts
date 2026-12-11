// Step 3: checked earnings and question tags for every film → output/films.json, output/people.json
import "./run-here.mjs";
import { readJson, writeJson } from "../lib.mjs";
import {
  ALSO,
  DECADES,
  ERAS,
  EXTRAS,
  LETTERS,
  NOUNS,
  TOPICS,
  YEARS,
} from "../../src/games/heist/lib/catalog";

type Raw = {
  title: string;
  titleSk: string | null;
  titleCs: string | null;
  original: string;
  language: string;
  date: string;
  runtime: number;
  genres: string[];
  collection: { id: number; name: string } | null;
  directors: [number, string][];
  cast: [number, string][];
  keywords: string[];
  companies: string[];
  overview: string;
  poster: string | null;
  ratings: number;
  revenue: number;
  budget: number;
  wikidata: string | null;
};
const raw: Record<string, Raw> = readJson("data/tmdb.json");
const pages: Record<string, string | null> = readJson("data/pages.json");
const wikipedia: Record<string, { line: string; amount: number | null }> =
  readJson("data/wikipedia.json");
const checkedByHand: Record<string, number | null> = readJson(
  "earnings-by-hand.json",
  {},
);
const boxOffice: { tmdbId: number; titleSk: string | null; revenue: number }[] =
  readJson("../box-office/output/movies.json");
const inBoxOffice = new Map(boxOffice.map((m) => [m.tmdbId, m]));

const GENRES: Record<string, string> = {
  Comedy: "comedy",
  Action: "action",
  Horror: "horror",
  Animation: "animated",
  "Science Fiction": "scifi",
  Romance: "romance",
  Fantasy: "fantasy",
  War: "war",
  Western: "western",
  Crime: "crime",
  Family: "family",
};
/** Topics: TMDB keywords, and words in the plot summary for the films where the keyword is missing. */
const TOPIC_RULES: Record<string, { keywords: string[]; text?: RegExp }> = {
  vampires: {
    keywords: ["vampire", "dracula", "vampire hunter (slayer)"],
    text: /\bvampire/i,
  },
  zombies: { keywords: ["zombie", "zombie apocalypse"], text: /\bzombie/i },
  dinosaurs: { keywords: ["dinosaur", "tyrannosaurus rex"], text: /dinosaur/i },
  space: {
    keywords: [
      "space",
      "space travel",
      "spacecraft",
      "astronaut",
      "outer space",
      "space opera",
      "space station",
      "space mission",
      "spaceman",
      "space battle",
    ],
    text: /\bastronaut|\bspaceship|outer space|space station|\bgalaxy\b/i,
  },
  aliens: {
    keywords: [
      "alien",
      "alien invasion",
      "extraterrestrial",
      "alien life-form",
      "alien race",
      "ufo",
      "human alien",
      "space opera",
    ],
    text: /\baliens?\b|extraterrestrial/i,
  },
  robots: {
    keywords: [
      "robot",
      "android",
      "artificial intelligence (a.i.)",
      "cyborg",
      "mecha",
      "giant robot",
      "humanoid robot",
      "droid",
    ],
    text: /\brobots?\b|\bandroid|\bcyborg/i,
  },
  superheroes: {
    keywords: [
      "superhero",
      "superhero team",
      "super power",
      "marvel cinematic universe (mcu)",
      "dc extended universe (dceu)",
      "superhero spoof",
      "masked superhero",
      "masked vigilante",
    ],
    text: /superhero/i,
  },
  "time-travel": {
    keywords: ["time travel", "time loop", "time machine", "time paradox"],
    text: /time.travel|back in time|time machine/i,
  },
  christmas: {
    keywords: [
      "christmas",
      "santa claus",
      "christmas eve",
      "christmas horror",
      "christmas party",
      "holiday season",
    ],
    text: /christmas|\bsanta\b/i,
  },
  magic: {
    keywords: [
      "witch",
      "wizard",
      "magic",
      "witchcraft",
      "sorcerer",
      "sorceress",
      "warlock",
      "magician",
    ],
    text: /\bwitch(es|craft)?\b|\bwizard|\bsorcer/i,
  },
  pirates: {
    keywords: ["pirate", "pirate ship", "piracy"],
    text: /\bpirates?\b/i,
  },
  spies: {
    keywords: [
      "spy",
      "secret agent",
      "espionage",
      "undercover agent",
      "spy thriller",
      "spies",
      "mi6",
      "central intelligence agency (cia)",
      "kgb",
      "british secret service",
      "double agent",
      "spy spoof",
    ],
    text: /\bsp(y|ies)\b|secret agent|espionage|\bCIA\b/i,
  },
  robbery: {
    keywords: [
      "heist",
      "robbery",
      "bank robbery",
      "bank robber",
      "thief",
      "diamond heist",
      "robber",
      "casino heist",
      "armed robbery",
      "con artist",
      "theft",
      "heist movie",
    ],
    text: /\bheist|\brob(s|bed|bing|bery|beries|bers?)?\b|\bthie(f|ves)\b|\bsteal/i,
  },
  "serial-killer": {
    keywords: [
      "serial killer",
      "slasher",
      "psychopathic killer",
      "mass murderer",
      "psycho killer",
      "masked killer",
    ],
    text: /serial killer|serial-killer/i,
  },
  ww2: {
    keywords: [
      "world war ii",
      "nazi",
      "holocaust (shoah)",
      "nazi germany",
      "d-day",
      "pearl harbor",
      "nazi occupation",
      "normandy, france",
      "resistance (french)",
    ],
    text: /world war (ii|two|2)\b|second world war|\bnazi|\bWWII\b|holocaust/i,
  },
  sport: {
    keywords: [
      "sports",
      "sport",
      "boxing",
      "boxer",
      "american football",
      "football (soccer)",
      "baseball",
      "basketball",
      "ice hockey",
      "wrestling",
      "wrestler",
      "golf",
      "tennis",
      "formula one",
      "surfing",
      "olympic games",
      "car race",
      "car racing",
      "racing",
      "underdog",
      "martial arts tournament",
      "skateboarding",
      "figure skating",
      "sports team",
      "coach",
      "running",
      "marathon",
      "horse racing",
      "motor sport",
      "cheerleader",
      "mma",
      "mixed martial arts",
      "soccer",
      "swimming",
      "bowling",
      "dodgeball",
      "auto racing",
    ],
    text: /\bbox(er|ing)\b|football|baseball|basketball|\bhockey|wrestl(er|ing)|\bathlete|olympic|\btennis|\bgolf(er)?\b|\bsports?\b/i,
  },
  ghosts: {
    keywords: [
      "ghost",
      "poltergeist",
      "haunted house",
      "haunting",
      "ghostbuster",
      "spirit",
      "ghost story",
      "haunted mansion",
    ],
    text: /\bghosts?\b|haunted/i,
  },
  sharks: {
    keywords: [
      "shark",
      "shark attack",
      "killer shark",
      "great white shark",
      "megalodon",
    ],
    text: /\bsharks?\b/i,
  },
  gangsters: {
    keywords: [
      "gangster",
      "mafia",
      "organized crime",
      "mobster",
      "mafia boss",
      "gang",
      "street gang",
      "yakuza",
      "italian mafia",
      "mob boss",
      "crime boss",
      "gang war",
      "triad",
      "drug cartel",
      "crime family",
      "russian mafia",
      "drug lord",
    ],
    text: /\bgangs?\b|gangster|\bmafia|\bmob(ster)?\b|crime (boss|lord|family)/i,
  },
  prison: {
    keywords: [
      "prison",
      "prison escape",
      "prisoner",
      "jail",
      "penitentiary",
      "convict",
      "prison cell",
      "death row",
      "prison break",
      "maximum security prison",
      "women's prison",
      "prison riot",
      "imprisonment",
      "wrongful imprisonment",
    ],
    text: /\bprison|\bjail|penitentiary|\binmate|\bconvict/i,
  },
  apocalypse: {
    keywords: [
      "post-apocalyptic future",
      "post-apocalypse",
      "apocalypse",
      "end of the world",
      "zombie apocalypse",
      "nuclear holocaust",
      "dystopia",
    ],
    text: /apocaly|end of the world|ravaged|wasteland/i,
  },
  wedding: {
    keywords: [
      "wedding",
      "bride",
      "wedding planner",
      "wedding ceremony",
      "groom",
      "engagement",
      "bridesmaid",
      "bachelor party",
      "wedding party",
      "honeymoon",
      "runaway bride",
      "bachelorette party",
      "wedding reception",
      "arranged marriage",
    ],
    text: /\bwedding|\bbride|\bengaged\b|get(ting)? married|bachelor(ette)? party|to marry\b/i,
  },
  dragons: { keywords: ["dragon", "dragons"], text: /\bdragons?\b/i },
  "martial-arts": {
    keywords: [
      "martial arts",
      "kung fu",
      "karate",
      "samurai",
      "ninja",
      "martial arts tournament",
      "wuxia",
      "mixed martial arts",
      "gun fu",
      "taekwondo",
      "judo",
      "muay thai",
      "kickboxing",
    ],
    text: /martial art|kung fu|karate|\bninja|\bsamurai/i,
  },
  hitman: {
    keywords: [
      "hitman",
      "assassin",
      "contract killer",
      "hired killer",
      "female assassin",
      "hitwoman",
      "professional killer",
      "assassination",
    ],
    text: /\bhitm[ae]n|\bassassin|contract killer|hired killer/i,
  },
  "true-story": {
    keywords: [
      "based on true story",
      "biography",
      "based on memoir or autobiography",
      "true crime",
      "historical event",
      "biographical",
      "based on real events",
      "docudrama",
      "real life",
    ],
    text: /true story|real-life|true events|true-life/i,
  },
  comic: {
    keywords: [
      "based on comic",
      "based on graphic novel",
      "based on manga",
      "marvel cinematic universe (mcu)",
      "dc extended universe (dceu)",
      "marvel comic",
      "dc comics",
      "based on comic book",
    ],
    text: /\bcomics?\b|graphic novel/i,
  },
  "video-game": {
    keywords: ["based on video game"],
    text: /based on the (popular |hit |best-selling )?video ?game/i,
  },
  bond: { keywords: ["james bond"], text: /\bJames Bond\b|\bBond\b.*\bMI6\b/ },
  marvel: { keywords: ["marvel cinematic universe (mcu)"] },
};
const STUDIOS: Record<string, RegExp> = {
  pixar: /^Pixar/i,
  disney: /disney/i,
  dreamworks: /^DreamWorks/i,
  ghibli: /Ghibli/i,
  a24: /^A24/i,
  blumhouse: /^Blumhouse/i,
};
/** \b doesn't know letters with accents: "v", "biel" must not match inside other words. */
const words = (list: string, flags = "iu") =>
  new RegExp(`(?<!\\p{L})(${list})(?!\\p{L})`, flags);
const NUMBERS = words(
  "one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|twenty|thirty|forty|fifty|sixty|hundred|thousand|million|first|second|third|fourth|fifth|sixth|seventh|jeden|jedna|dva|dve|tri|traja|štyri|štyria|štvorka|päť|piatich|šesť|sedem|siedmi|siedmich|osem|deväť|desať|desiatich|jedenásť|jedenástka|dvanásť|dvanástka|dvanásta|trinásť|trinástka|dvadsať|štyridsať|päťdesiat|tisíc|milión|prvý|prvá|prvé|druhý|druhá|druhé|tretí|tretia|štvrtý|piaty|šiesty|siedmy",
);
const ROMAN = words(
  "II|III|IV|VI|VII|VIII|IX|XII|(?<=(Rocky|Episode|Epizóda) )V",
  "u",
);
const hasNumber = (t: string) =>
  /\d/.test(t) || NUMBERS.test(t) || ROMAN.test(t);
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");
const COLOURS = words(
  "red|blue|green|yellow|orange|pink|purple|violet|black|white|gr[ae]y|brown|gold|golden|goldeneye|silver|scarlet|crimson|červen\\p{L}*|modr\\p{L}*|zelen\\p{L}*|žlt\\p{L}*|ružov\\p{L}*|fialov\\p{L}*|purpur\\p{L}*|čiern\\p{L}*|biel\\p{L}*|siv\\p{L}{1,3}|hned(á|é|ý|ej|ého)|zlat\\p{L}*|strieborn\\p{L}*",
);
const ANIMALS = words(
  "dogs?|cats?|wol(f|ves|verine)|bears?|lions?|tigers?|apes?|monkeys?|spiders?|spider-man|batman|bats?|birds?|fox|horses?|rats?|mouse|mice|pigs?|sharks?|whales?|fish|dolphins?|penguins?|snakes?|anaconda|swan|eagle|hawk|duck|chicken|rabbit|bunny|bulls?|bee|ants?|ant-man|flies|fly|bugs?|butterfly|elephants?|panda|puss|ratatouille|hedgehog|dragonfly|raven|crow|falcon|lobster|turtles?|frog|panther|cobra|worm|scorpion|lambs?|goats?|squirrel|raccoon|dinosaurs?|puppy|hounds?|stallion|seabiscuit|beaver|leopard|jaguar|crocodile|alligator|kocúr|mravec|ježko|panter|vlk|vlci|vlkov|pes|psy|psi|psov|mačk[ay]|lev|medveď|opíc|opice|jahniat|myš|had|hady|žralok|kôň|koňa|slon|sloni|vták|vtáky|labuť|havran|sliepky|krab|škorpión|líška|orol|býk|korytnačky|včela|žaba|králika|chrobáka|prasiatko|vlkmi|vlka|jastrab|králiček|líščiak|volavka|lišiak|žraloka",
);
const wordCount = (t: string) =>
  t
    .replace(/[–—:&-]+(?=\s)/g, "")
    .trim()
    .split(/\s+/).length;
const isWord = (t: string) => !/\s/.test(t.trim());

/* earnings: Wikipedia's total has a source and covers the whole world; TMDB fills gaps */
const report = {
  wikipedia: 0,
  agree: 0,
  tmdbOnly: 0,
  none: 0,
  differ: [] as string[],
  odd: [] as string[],
};
function earnings(id: number, f: Raw): number | null {
  if (String(id) in checkedByHand) return checkedByHand[id];
  const page = f.wikidata && pages[f.wikidata];
  const line =
    (page &&
      wikipedia[page]?.line
        .replace(/<ref[^]*?(<\/ref>|\/>)/g, "")
        .replace(/\s+/g, " ")) ||
    "";
  const tmdb = f.revenue > 1e6 ? f.revenue : null;
  let wiki = (page && wikipedia[page]?.amount) || null;
  // rentals (the studio's share) or one country's earnings aren't the worldwide total
  if (/(HK|NT|CA|AU|NZ|[ACSR])\$/.test(line)) wiki = null; // other dollars
  const partial =
    /rental|united states|north america|domestic|\((US|U\.S\.)|canada|re-release|equivalent|adjusted/i.test(
      line,
    );
  if (
    wiki &&
    partial &&
    (!tmdb || wiki < tmdb || /equivalent|adjusted/i.test(line))
  ) {
    if (!tmdb) return null;
    wiki = null;
  }
  const name = `${id} ${f.title} (${f.date.slice(0, 4)}) ${f.ratings} ratings`;
  if (inBoxOffice.has(id)) return inBoxOffice.get(id)!.revenue;
  if (!wiki && !tmdb) {
    report.none++;
    return null;
  }
  const amount = wiki ?? tmdb!;
  if (wiki) report.wikipedia++;
  else {
    report.tmdbOnly++;
    // a film everybody rated that earned next to nothing: a typing error or a streaming film
    if (f.budget > 20e6 && amount < f.budget * 0.05) {
      report.odd.push(`${name}: ${amount / 1e6}M, budget ${f.budget / 1e6}M`);
      return null;
    }
  }
  if (wiki && tmdb) {
    const ratio = wiki / tmdb;
    if (ratio > 0.8 && ratio < 1.25) report.agree++;
    else
      report.differ.push(
        `${name}: Wikipedia ${(wiki / 1e6).toFixed(1)}M, TMDB ${(tmdb / 1e6).toFixed(1)}M | ${line.slice(0, 130)}`,
      );
  }
  return Math.round(amount);
}

/* the first film of each series, to know which ones are sequels */
const firstOf = new Map<number, string>();
for (const f of Object.values(raw))
  if (
    f.collection &&
    (!firstOf.has(f.collection.id) || f.date < firstOf.get(f.collection.id)!)
  )
    firstOf.set(f.collection.id, f.date);

/* people worth a question: the stars and directors whose films were rated most (leading part = first 3 names) */
const STARS = 170;
const DIRECTORS = 60;
const leads = new Map<string, { name: string; fame: number }>();
for (const f of Object.values(raw)) {
  if (f.genres.includes("Documentary")) continue;
  const count = (tag: string, name: string) =>
    leads.set(tag, { name, fame: (leads.get(tag)?.fame ?? 0) + f.ratings });
  f.cast.slice(0, 3).forEach(([id, name]) => count(`actor:${id}`, name));
  f.directors.forEach(([id, name]) => count(`director:${id}`, name));
}
const famous = (kind: string, count: number) =>
  [...leads]
    .filter(([tag]) => tag.startsWith(kind))
    .sort((a, b) => b[1].fame - a[1].fame)
    .slice(0, count)
    .map(([tag, p]) => ({ tag, name: p.name }));
// directors who nearly always work together (the Coens, the Russos) count as one: the first one found stands for both
const filmsOf = (tag: string) =>
  Object.values(raw).filter((f) =>
    f.directors.some(([id]) => `director:${id}` === tag),
  );
const directors: { tag: string; name: string }[] = [];
for (const d of famous("director", DIRECTORS)) {
  const films = filmsOf(d.tag);
  const twin = directors.some(
    (o) =>
      films.filter((f) =>
        f.directors.some(([id]) => `director:${id}` === o.tag),
      ).length >
      films.length / 2,
  );
  if (!twin) directors.push(d);
}
const people = [...famous("actor", STARS), ...directors];
const askable = new Set(people.map((p) => p.tag));

const titleTags = (title: string) =>
  [
    isWord(title) && "title:one-word",
    wordCount(title) === 2 && "title:two-words",
    wordCount(title) >= 5 && "title:long",
    COLOURS.test(title) && "title:colour",
    ANIMALS.test(title) && "title:animal",
    hasNumber(title) && "title:number",
    `letter:${plain(title)[0].toUpperCase()}`,
    `letter:${plain(title.replace(/^(The|An?) /, ""))[0].toUpperCase()}`,
  ].filter((t): t is string => Boolean(t));

const films = Object.entries(raw).map(([key, f]) => {
  const id = Number(key);
  const titleSk =
    inBoxOffice.get(id)?.titleSk ?? f.titleSk?.replaceAll(" - ", " – ") ?? null;
  const year = Number(f.date.slice(0, 4));
  const documentary = f.genres.includes("Documentary");
  const tags = [
    ...f.genres.filter((g) => g in GENRES).map((g) => `genre:${GENRES[g]}`),
    `decade:${Math.floor(year / 10) * 10}`,
    `year:${year}`,
    year < 1990 && "era:before-1990",
    year < 2000 ? "era:before-2000" : "era:since-2000",
    year >= 2015 && "era:since-2015",
    ...f.genres.map((g) => `also:${GENRES[g]}`),
    ...Object.entries(TOPIC_RULES)
      .filter(
        ([, r]) =>
          f.keywords.some((k) => r.keywords.includes(k.toLowerCase())) ||
          r.text?.test(`${f.title}. ${f.overview}`),
      )
      .map(([t]) => `topic:${t}`),
    ...Object.entries(STUDIOS)
      .filter(([, r]) => f.companies.some((c) => r.test(c)))
      .map(([s]) => `studio:${s}`),
    ...(documentary ? [] : f.cast.map(([p]) => `actor:${p}`)),
    ...f.directors.map(([p]) => `director:${p}`),
    (f.keywords.includes("sequel") ||
      (f.collection && f.date > firstOf.get(f.collection.id)!)) &&
      "kind:sequel",
    // an answer counts in either language; "en/…" and "sk/…" say in which, for the examples
    ...titleTags(f.title).flatMap((t) => [t, `en/${t}`]),
    ...titleTags(titleSk ?? f.title).flatMap((t) => [t, `sk/${t}`]),
    f.runtime > 150 && "length:long",
    f.runtime > 0 && f.runtime < 90 && "length:short",
    f.language !== "en" && "language:not-english",
    `language:${f.language}`,
  ].filter((t): t is string => Boolean(t));
  const asked = (tag: string) => {
    const t = tag.replace(/^(en|sk)\//, "");
    return (
      t in NOUNS ||
      t in DECADES ||
      t in ERAS ||
      YEARS.includes(t) ||
      t in ALSO ||
      t in TOPICS ||
      t in EXTRAS ||
      LETTERS.includes(t) ||
      askable.has(t)
    );
  };
  return {
    id,
    title: f.title,
    titleSk: titleSk === f.title ? null : titleSk,
    // other names people may type: Czech and original title
    aliases: [...new Set([f.titleCs, f.original])].filter(
      (t): t is string =>
        Boolean(t) &&
        t !== f.title &&
        t !== titleSk &&
        /\p{Script=Latin}/u.test(t!),
    ),
    year,
    poster: f.poster,
    ratings: f.ratings,
    revenue: earnings(id, f),
    tags: [...new Set(tags)].filter(asked),
  };
});
for (const t of Object.keys(TOPICS))
  if (!(t.split(":")[1] in TOPIC_RULES)) throw new Error(`no rule for ${t}`);
films.sort((a, b) => b.ratings - a.ratings);
writeJson("output/films.json", films);
writeJson("output/people.json", people);
writeJson("data/report.json", report);
console.log(
  `${films.length} films, ${films.filter((f) => f.revenue).length} with earnings; ${people.filter((p) => p.tag[0] === "a").length} actors, ${people.filter((p) => p.tag[0] === "d").length} directors`,
);
console.log({
  ...report,
  differ: report.differ.length,
  odd: report.odd.length,
});
