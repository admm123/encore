// Hranice, step 6: a little context before every question, in English and Slovak: the opening
// sentences of the Wikipedia article the question is about, with everything that would give the
// answer away blanked out ("___"): the answer country, its adjectives and its capital, the year,
// the name asked for. Questions about Europe as a whole get a sentence written by hand.
// Run after step 2 (it rewrites its output). Reads output/questions.json and data/wiki-*.json (step 5), writes output/questions.json with
// `context` (a question without context in both languages is left out) and prints a sample.
import { readJson, writeJson } from "../lib.mjs";
import { COUNTRIES } from "./countries.mjs";
import { DATE_ARTICLES } from "./date-articles.mjs";

const DIR = new URL(".", import.meta.url).pathname;
const questions = readJson(DIR + "output/questions.json");
const links = readJson(DIR + "data/wiki-links.json");
const wiki = {
  en: readJson(DIR + "data/wiki-en.json"),
  sk: readJson(DIR + "data/wiki-sk.json"),
};
const dates = readJson(DIR + "data/wiki-dates-en.json");
const answers = readJson(DIR + "../../src/games/hranice/data/answers.json");
const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));
const BLANK = "___";

// ---------- what gives a country away ----------
/** English words (whole), Slovak stems (any ending): names, adjectives, people */
const GIVEAWAY = {
  IS: ["Iceland Icelandic Icelander Icelanders", "island islandsk"],
  NO: ["Norway Norwegian Norwegians", "nórsk"],
  SE: ["Sweden Swedish Swede Swedes", "švédsk šveds švéd"],
  FI: ["Finland Finnish Finn Finns", "fínsk fín"],
  DK: ["Denmark Danish Dane Danes", "dánsk dán"],
  GB: [
    "United Kingdom UK British Britain Briton England English Scotland Scottish Scot Scots Wales Welsh",
    "spojené kráľovstv spojeného kráľovstv spojenom kráľovstv británi britsk angli anglick škótsk škót wales walesk",
  ],
  IE: ["Ireland Irish", "írsk ír"],
  PT: ["Portugal Portuguese", "portugal"],
  ES: ["Spain Spanish Spaniard Spaniards", "španiel"],
  FR: ["France French Frenchman", "francúz"],
  BE: ["Belgium Belgian Belgians", "belgick belgičan"],
  NL: ["Netherlands Dutch Holland", "holandsk holanď nizozem"],
  LU: ["Luxembourg Luxembourgish Luxembourger", "luxembur"],
  DE: ["Germany German Germans", "nemeck nemc nemec"],
  CH: ["Switzerland Swiss", "švajčiar"],
  AT: ["Austria Austrian Austrians", "rakús"],
  IT: ["Italy Italian Italians", "talian"],
  MT: ["Malta Maltese", "malt"],
  CZ: [
    "Czechia Czech Czechs Bohemia Bohemian Moravia Moravian",
    "česk čech čes moravsk morav",
  ],
  SK: ["Slovakia Slovak Slovaks", "slovensk slovák"],
  PL: ["Poland Polish Pole Poles", "poľsk poliak"],
  HU: ["Hungary Hungarian Hungarians Magyar", "maďar uhorsk uhors"],
  SI: ["Slovenia Slovenian Slovene Slovenes", "slovin"],
  HR: ["Croatia Croatian Croat Croats", "chorvát"],
  BA: ["Bosnia Herzegovina Bosnian Bosniak", "bosn hercegovin"],
  RS: ["Serbia Serbian Serb Serbs", "srbsk srb"],
  ME: [
    "Montenegro Montenegrin",
    "čiernohorsk čiernej hor čierna hora čiernu horu čiernou horou",
  ],
  AL: ["Albania Albanian Albanians", "albán"],
  MK: ["North Macedonia Macedonia Macedonian Macedonians", "macedón"],
  GR: ["Greece Greek Greeks Hellenic", "gréck grék"],
  BG: ["Bulgaria Bulgarian Bulgarians", "bulhar"],
  RO: ["Romania Romanian Romanians", "rumun"],
  MD: ["Moldova Moldovan Moldavia", "moldav"],
  UA: ["Ukraine Ukrainian Ukrainians", "ukrajin"],
  BY: ["Belarus Belarusian Belarusians", "bielorus"],
  LT: ["Lithuania Lithuanian Lithuanians", "litv litovsk"],
  LV: ["Latvia Latvian Latvians", "lotyš"],
  EE: ["Estonia Estonian Estonians", "estón"],
  RU: ["Russia Russian Russians Soviet USSR", "rusk rus sovietsk zssr"],
  CY: ["Cyprus Cypriot Cypriots", "cypr cypersk"],
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const L = "\\p{L}";
/** whole words, possibly with endings: "Slovak" also blanks "Slovaks" and "Slovak-born" */
const word = (w) => new RegExp(`(?<!${L})${esc(w)}(?:'s|s)?(?!${L})`, "giu");
const stem = (s) => new RegExp(`(?<!${L})${esc(s)}${L}*`, "giu");
/** a name and its parts: "Albert Einstein" → the whole, "Einstein", "Einsteina" */
const SMALL = new Set(
  "the of and de la le von van der den di da del dos bitka pri pod nad na v vo z zo a battle siege treaty war river lake mount saint san national park kingdom republic of národný park jazero rieka kráľovstvo republika svätý sv st".split(
    " ",
  ),
);
function nameForms(name, lang) {
  const out = [
    new RegExp(
      `(?<!${L})${esc(name)}${lang === "en" ? "(?:'s|s)?(?!" + L + ")" : L + "{0,3}(?!" + L + ")"}`,
      "giu",
    ),
  ];
  for (const w of name.split(/[\s,–-]+/)) {
    const x = w.replace(/[.()]/g, "");
    if (x.length < 4 || SMALL.has(x.toLowerCase())) continue;
    // Slovak changes the endings (Einstein → Einsteina, Bratislava → Bratislave)
    out.push(
      lang === "sk"
        ? stem(x.slice(0, x.length - (x.length >= 6 ? 2 : 1)))
        : x.length >= 7
          ? stem(x.slice(0, -1))
          : word(x),
    );
  }
  return out;
}
function countryForms(code, lang, keep = "") {
  const [en, sk] = GIVEAWAY[code];
  const forms =
    lang === "en"
      ? [
          /(?<!\p{L})the (United Kingdom|Netherlands|Czech Republic)/giu,
          ...en.split(" ").map(word),
        ]
      : sk
          .split(" ")
          .map((s) => (s.includes(" ") ? new RegExp(esc(s), "giu") : stem(s)));
  // its capital and the names of the country too (Bratislava gives Slovakia away)
  for (const n of [...answers.capital[code], ...answers.country[code]])
    if (!keep.includes(n)) forms.push(...nameForms(n, lang));
  return forms;
}

// ---------- text ----------
/** without anything in brackets (pronunciations, dates, other names) */
function plain(text) {
  let s = text
    .split("\n")
    .filter((p) => p.trim())
    .slice(0, 2)
    .join(" ");
  for (let i = 0; i < 3; i++) s = s.replace(/\s*[([][^()[\]]*[)\]]/g, "");
  return s
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}
const ABBR =
  /(?:\b(?:St|Mt|Dr|Mr|Mrs|Jr|Sr|sv|Sv|gen|tzv|napr|resp|r|n|l|Kr|pred|tj|t|j|pol|stor|km|mil|tis|ca|c|e|g|i|e\.g|i\.e|vs|No|U\.S|Ing|Mgr|prof|doc)|\b\p{Lu}|\d)\.$/u;
function sentences(text) {
  const parts = text.split(/(?<=[.!?])\s+(?=[\p{Lu}„"])/u);
  const out = [];
  for (const p of parts) {
    if (out.length && ABBR.test(out[out.length - 1]))
      out[out.length - 1] += " " + p;
    else out.push(p);
  }
  return out.map((s) => s.trim()).filter(Boolean);
}
function blank(s, forms) {
  for (const f of forms) s = s.replace(f, BLANK);
  return s.replace(/___(?:[\s-]*___)+/g, BLANK).replace(/___-\p{L}+/gu, BLANK);
}
const MIN = 70;
const MAX = 260;
/** a few sentences of `text` with `forms` blanked, starting at sentence `from` */
function context(text, forms, from = 0, skip = null) {
  const all = sentences(plain(text));
  if (!all.length) return null;
  const order = [
    ...all.slice(from % all.length),
    ...all.slice(0, from % all.length),
  ];
  let out = "";
  for (const s of order) {
    if (skip?.test(s)) continue;
    const b = blank(s, forms);
    const blanks = (b.match(/___/g) ?? []).length;
    if (
      b.length < 25 ||
      blanks > 3 ||
      b.length > 300 ||
      b.replace(/___/g, "").length < b.length * 0.6
    )
      continue;
    if (out && out.length + b.length > MAX) break;
    out = out ? out + " " + b : b;
    if (out.length >= MIN) break;
  }
  return out.length >= 40 ? out : null;
}

// ---------- by hand: Europe as a whole ----------
const t = (en, sk) => ({ en, sk });
const EUROPE = {
  mostPeople: t(
    "Europe's countries differ hugely: Russia has over 140 million people, Malta just over half a million.",
    "Európske krajiny sa veľmi líšia: Rusko má vyše 140 miliónov obyvateľov, Malta len niečo vyše pol milióna.",
  ),
  largest: t(
    "Russia is by far the largest country in Europe, while Malta is the smallest country in this game.",
    "Rusko je zďaleka najväčšia krajina Európy, Malta je najmenšia krajina v tejto hre.",
  ),
  inEu: t(
    "The European Union has 27 member states. The United Kingdom left it in 2020, and some countries, like Norway and Switzerland, never joined.",
    "Európska únia má 27 členských štátov. Spojené kráľovstvo z nej v roku 2020 vystúpilo a niektoré krajiny, napríklad Nórsko a Švajčiarsko, nikdy nevstúpili.",
  ),
  euro: t(
    "The euro is the money of most EU countries, but some members, such as Poland, Czechia and Sweden, keep their own currency.",
    "Euro je menou väčšiny krajín EÚ, no niektoré, napríklad Poľsko, Česko a Švédsko, si ponechávajú vlastnú menu.",
  ),
  landlocked: t(
    "Ten countries in this game have no sea coast at all. For centuries, access to the sea decided trade, wars and wealth.",
    "Desať krajín v tejto hre nemá vôbec more. Prístup k moru celé storočia rozhodoval o obchode, vojnách aj bohatstve.",
  ),
  notNato: t(
    "NATO was founded in 1949 by 12 countries. Its newest members are Finland (2023) and Sweden (2024).",
    "NATO založilo v roku 1949 dvanásť krajín. Najnovšími členmi sú Fínsko (2023) a Švédsko (2024).",
  ),
  inYU: t(
    "Yugoslavia was a federation in the Balkans, founded in 1918. It broke apart in wars during the 1990s.",
    "Juhoslávia bola federácia na Balkáne, ktorá vznikla v roku 1918. V 90. rokoch sa rozpadla vo vojnách.",
  ),
  inSU: t(
    "The Soviet Union was founded in 1922 and broke up in 1991 into 15 independent countries.",
    "Sovietsky zväz vznikol v roku 1922 a v roku 1991 sa rozpadol na 15 nezávislých štátov.",
  ),
  inCS: t(
    "Czechoslovakia was founded in 1918 and split peacefully at the start of 1993 – the 'Velvet Divorce'.",
    "Československo vzniklo v roku 1918 a na začiatku roka 1993 sa pokojne rozdelilo – hovorí sa o „zamatovom rozvode“.",
  ),
  inAH: t(
    "Austria-Hungary was the Habsburgs' dual monarchy from 1867 until it collapsed at the end of World War I in 1918.",
    "Rakúsko-Uhorsko bolo dualistickou monarchiou Habsburgovcov od roku 1867 až do rozpadu na konci prvej svetovej vojny v roku 1918.",
  ),
  longestRiver: t(
    "Rivers were Europe's first highways: cities, trade and borders grew along them.",
    "Rieky boli prvými diaľnicami Európy – pozdĺž nich rástli mestá, obchod aj hranice.",
  ),
  highestMountain: t(
    "Europe's highest peaks rise in the Alps, the Caucasus and the Pyrenees; many were first climbed only in the 18th and 19th centuries.",
    "Najvyššie vrchy Európy sú v Alpách, na Kaukaze a v Pyrenejach; mnohé ľudia prvý raz zdolali až v 18. a 19. storočí.",
  ),
  biggestCity: t(
    "Europe's big cities grew fastest in the 19th century, when industry drew millions of people from the countryside.",
    "Veľké mestá Európy rástli najrýchlejšie v 19. storočí, keď priemysel prilákal z vidieka milióny ľudí.",
  ),
};
EUROPE.notEu = EUROPE.inEu;
EUROPE.noEuro = EUROPE.euro;
EUROPE.coast = EUROPE.landlocked;

// ---------- which article, what to blank ----------
/** sentences that give these questions away whatever is blanked */
const SKIP = {
  population: /\d/,
  area: /\d/,
  neighbour: /border|neighbo|hranič|sused|\bwith\b.*\band\b.*\band\b/i,
  eu: /\d{4}|European Union|EU\b|Európsk|EÚ/i,
  nato: /\d{4}|NATO/i,
  phone: /\+\d/,
};
const COUNTRY_LEVEL = new Set([
  "neighbour",
  "flag",
  "flagOf",
  "domain",
  "phone",
  "population",
  "area",
  "eu",
  "nato",
]);
const RIDDLE = new Set([
  "city",
  "person",
  "landmark",
  "park",
  "lake",
  "island",
  "mountain",
  "river",
  "company",
  "club",
  "food",
  "battle",
  "leader",
  "capital",
  "currency",
  "language",
  "highest",
  "region",
]);
const seed = (s) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const textOf = (lang, title) => (title ? (wiki[lang][title]?.text ?? "") : "");

function articles(q) {
  if (q.kind === "historyYear") {
    const en = q.wiki;
    return { en, sk: dates[en]?.sk ?? null, enText: dates[en]?.text ?? "" };
  }
  const qid = COUNTRY_LEVEL.has(q.kind)
    ? byCode.get(q.country).qid
    : /^Q\d+/.exec(q.item)?.[0];
  return { en: links[qid]?.en ?? null, sk: links[qid]?.sk ?? null };
}

function contextFor(q) {
  if (EUROPE[q.kind]) return EUROPE[q.kind];
  const a = articles(q);
  const out = {};
  for (const lang of ["en", "sk"]) {
    const text =
      lang === "en" && a.enText !== undefined
        ? a.enText
        : textOf(lang, a[lang]);
    if (!text) return null;
    const forms = [];
    if (q.typed?.kind === "country" || q.kind === "neighbour") {
      const right =
        q.typed?.code ??
        COUNTRIES.find(
          (c) =>
            c.en.replace(/^the /, "") === q.en.choices[0] ||
            c.sk === q.sk.choices[0],
        )?.code;
      if (right)
        forms.push(...countryForms(right, lang, q.en.q + " " + q.sk.q));
    }
    if (q.typed?.kind === "year")
      forms.push(new RegExp(`(?<!\\d)${q.typed.year}(?!\\d)`, "g"));
    if (q.kind === "eu" || q.kind === "nato")
      forms.push(new RegExp(`(?<!\\d)${q.en.choices[0]}(?!\\d)`, "g"));
    // sentences that would give these away are skipped (see SKIP), not blanked
    if (q.kind === "domain" || q.kind === "phone")
      forms.push(new RegExp(esc(q.en.choices[0]), "gi"));
    if (RIDDLE.has(q.kind))
      forms.push(
        ...nameForms(q[lang].choices[0], lang),
        ...nameForms(q.en.choices[0], lang),
      );
    if (q.kind === "capital")
      forms.push(
        ...answers.capital[q.country].flatMap((n) => nameForms(n, lang)),
      );
    const c = context(
      text,
      forms,
      COUNTRY_LEVEL.has(q.kind) ? 1 + (seed(q.id) % 5) : 0,
      SKIP[q.kind],
    );
    if (!c) return null;
    out[lang] = c;
  }
  return out;
}

const kept = [];
const lost = {};
for (const q of questions) {
  const c = contextFor(q);
  if (c) kept.push({ ...q, context: c });
  else lost[q.kind] = (lost[q.kind] ?? 0) + 1;
}
for (const q of kept) delete q.wiki;
if (process.env.WHY) {
  const why = {};
  for (const q of questions.filter((q) => q.kind === process.env.WHY)) {
    const a = articles(q);
    const r = !a.en
      ? "no en article"
      : !a.sk
        ? "no sk article"
        : !textOf("en", a.en)
          ? "no en text"
          : !textOf("sk", a.sk)
            ? "no sk text"
            : contextFor(q)
              ? "ok"
              : "filtered";
    why[r] = (why[r] ?? 0) + 1;
    if (r === "filtered" && why[r] < 4)
      console.log(
        q.en.q,
        "|",
        plain(textOf("en", a.en)).slice(0, 300),
        "|",
        plain(textOf("sk", a.sk)).slice(0, 300),
      );
  }
  console.log(process.env.WHY, why);
}
writeJson(DIR + "output/questions.json", kept);
console.log(
  `${kept.length} of ${questions.length} questions have context; history ${kept.filter((q) => q.topic === "history").length}`,
);
console.log(
  "left out:",
  Object.entries(lost)
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${k} ${n}`)
    .join(", "),
);
console.log(
  "per country:",
  COUNTRIES.map(
    (c) =>
      `${c.code} ${kept.filter((q) => q.country === c.code).length}/${kept.filter((q) => q.country === c.code && q.topic === "history").length}h`,
  ).join(" · "),
);
const show = process.argv[2];
if (show)
  for (const q of kept
    .filter((q) => (q.country ?? "EU") === show)
    .slice(0, Number(process.argv[3] ?? 40)))
    console.log(
      `\n[${q.kind}] ${q.context.en}\n  ${q.en.q} → ${q.en.choices[0]}\n  ${q.context.sk}\n  ${q.sk.q} → ${q.sk.choices[0]}`,
    );
