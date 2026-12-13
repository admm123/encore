// Hranice, step 6: a fun fact before every question, in English and Slovak, that never gives the
// answer away:
// - a question about a country ("What is the capital of Ukraine?", "Which of these lakes is in
//   Austria?") gets a fact about that country, written by hand (country-facts.mjs);
// - a question about a named person, place, battle or event ("In which country was Einstein
//   born?", "Battle of Stalingrad: in which year…?") gets a sentence or two from the opening of its
//   Wikipedia article: only sentences that do not name the answer (or a year near it);
// - a question about Europe as a whole gets a fact about Europe.
// A question about a named subject with no such sentence in both languages is left out.
// Run after step 2 (it rewrites its output). Reads output/questions.json and data/wiki-*.json (step 5), writes output/questions.json with
// `context` (a question without context in both languages is left out) and prints a sample.
import { readJson, writeJson } from "../lib.mjs";
import { COUNTRIES } from "./countries.mjs";
import {
  EUROPE_FACTS as EUROPE_1,
  EUROPE_KIND,
  FACTS as FACTS_1,
} from "./country-facts.mjs";
import { MORE_EUROPE, MORE_FACTS } from "./country-facts-2.mjs";

const FACTS = Object.fromEntries(
  Object.entries(FACTS_1).map(([c, list]) => [c, [...list, ...MORE_FACTS[c]]]),
);
const EUROPE_FACTS = Object.fromEntries(
  [...new Set([...Object.keys(EUROPE_1), ...Object.keys(MORE_EUROPE)])].map(
    (k) => [k, [...(EUROPE_1[k] ?? []), ...(MORE_EUROPE[k] ?? [])]],
  ),
);
EUROPE_KIND.first = "past";
EUROPE_KIND.last = "past";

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
const has = (s, forms) => forms.some((f) => ((f.lastIndex = 0), f.test(s)));
const ONE = 160;
const TWO = 230;
const PRONOUN =
  /^(He|She|It|They|His|Her|Its|Their|This|These|The latter|Ten|Tá|To|Jeho|Jej|Ich)\b/;
/** the first sentence or two of `text` that name none of `forms` */
function fromArticle(text, forms) {
  let out = "";
  for (const s of sentences(plain(text))) {
    if (s.length < 30 || s.length > 220 || has(s, forms) || /[:;]$/.test(s))
      continue;
    if (!out && PRONOUN.test(s)) continue;
    if (out && out.length + s.length > TWO) break;
    out = out ? out + " " + s : s;
    if (out.length >= ONE / 2) break;
  }
  return out || null;
}

// ---------- which questions get what ----------
const t = (en, sk) => ({ en, sk });
/** questions that name a subject: their facts come from its article */
const NAMED = new Set([
  ...[
    "capitalOf",
    "cityOf",
    "personOf",
    "landmarkOf",
    "parkOf",
    "lakeOf",
    "islandOf",
    "companyOf",
    "clubOf",
    "foodOf",
  ],
  ...["battleWhere", "eventWhere", "leaderOf", "oldState", "region"],
  ...["battleYear", "eventYear", "oldStateEnd", "historyYear"],
]);
/** country facts that would give these away */
const SKIP = {
  population: /\d|million|milión|people|ľud|obyvat/i,
  area: /\d|large|small|veľk|mal/i,
  neighbour: /border|neighbo|hranič|sused/i,
  eu: /\d{4}|European Union|\bEU\b|Európsk|EÚ/,
  nato: /\d{4}|NATO/,
  flag: /flag|vlajk|colou?r|farb/i,
  capital: /capital|hlavn/i,
  currency: /euro|coin|minc|mena|menou/i,
  language: /language|speak|spoken|jazyk|hovor|-čin/i,
  domain: /internet|online/i,
};
const seed = (s) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const textOf = (lang, title) => (title ? (wiki[lang][title]?.text ?? "") : "");
const pick = (list, q) => list[seed(q.id) % list.length];

/** everything a fact must not name: the choices (and their parts), in both languages */
function choiceForms(q, lang) {
  const own = q.country
    ? [
        ...answers.country[q.country],
        byCode.get(q.country).en,
        byCode.get(q.country).sk,
      ]
    : [];
  const forms = [];
  for (const l of ["en", "sk"])
    for (const c of q[l].choices)
      if (!own.includes(c)) forms.push(...nameForms(c, lang));
  if (q.typed?.kind === "capital")
    forms.push(
      ...answers.capital[q.typed.code].flatMap((n) => nameForms(n, lang)),
    );
  return forms;
}

function countryFact(q) {
  const ok = FACTS[q.country].filter(([en, sk]) => {
    if (SKIP[q.kind]?.test(en) || SKIP[q.kind]?.test(sk)) return false;
    if (q.typed?.kind === "year") {
      const near = (s) =>
        [...s.matchAll(/\d{3,4}/g)].some(
          (m) => Math.abs(Number(m[0]) - q.typed.year) < 60,
        );
      if (near(en) || near(sk)) return false;
    }
    return !has(en, choiceForms(q, "en")) && !has(sk, choiceForms(q, "sk"));
  });
  return ok.length ? t(...pick(ok, q)) : null;
}

function articleFact(q) {
  let en, sk, enText;
  if (q.kind === "historyYear")
    ((en = q.wiki), (sk = dates[en]?.sk), (enText = dates[en]?.text));
  else {
    const qid = /^Q\d+/.exec(q.item)?.[0];
    ((en = links[qid]?.en), (sk = links[qid]?.sk));
  }
  const out = {};
  for (const lang of ["en", "sk"]) {
    const text =
      lang === "en" && enText !== undefined
        ? enText
        : textOf(lang, lang === "en" ? en : sk);
    if (!text) return null;
    const forms = [];
    if (q.typed?.kind === "country")
      forms.push(...countryForms(q.typed.code, lang, q.en.q + " " + q.sk.q));
    if (q.typed?.kind === "year") {
      const y = q.typed.year;
      // the year, or any year close to it (it would narrow the answer down)
      forms.push({
        test: (s) =>
          [...s.matchAll(/\d{3,4}/g)].some(
            (m) => Math.abs(Number(m[0]) - y) < 60,
          ),
        lastIndex: 0,
      });
      forms.push(
        /\b(1[0-9]|20|[1-9])(st|nd|rd|th)\s+century|\b\d{1,2}\.\s*stor/i,
      );
    }
    if (q.kind === "region")
      forms.push(
        ...q.en.choices.slice(0, 1).flatMap((c) => nameForms(c, lang)),
        ...nameForms(q.sk.choices[0], lang),
      );
    const c = fromArticle(text, forms);
    if (!c) return null;
    out[lang] = c;
  }
  return out;
}

function contextFor(q) {
  if (EUROPE_KIND[q.kind] && (!q.country || q.kind === "flagOf")) {
    const pool = EUROPE_FACTS[EUROPE_KIND[q.kind]];
    // none that names one of the choices ("Mont Blanc is the highest…")
    const forms = (lang) => [
      ...choiceForms(q, lang),
      ...(q.kind === "flagOf" ? countryForms(q.country, lang) : []),
    ];
    const ok = pool.filter(
      ([en, sk]) => !has(en, forms("en")) && !has(sk, forms("sk")),
    );
    return ok.length ? t(...pick(ok, q)) : null;
  }
  if (NAMED.has(q.kind)) {
    const a = articleFact(q);
    if (a) return a;
    // a year question can fall back on the country (its facts are checked for nearby years)
    if (q.typed?.kind !== "year" || !q.country) return null;
  }
  return q.country ? countryFact(q) : null;
}

const kept = [];
const lost = {};
for (const q of questions) {
  const c = contextFor(q);
  if (c) kept.push({ ...q, context: c });
  else lost[q.kind] = (lost[q.kind] ?? 0) + 1;
}
for (const q of kept) delete q.wiki;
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
    .filter(
      (q) =>
        (q.country ?? "EU") === show &&
        (!process.argv[3] || q.kind === process.argv[3]),
    )
    .slice(0, 30))
    console.log(
      `\n[${q.kind}] ${q.context.en}\n  ${q.en.q} → ${q.en.choices[0]}\n  ${q.context.sk}\n  ${q.sk.q} → ${q.sk.choices[0]}`,
    );
