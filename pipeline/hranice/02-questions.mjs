// Hranice, step 2: questions from output/facts.json, in English and Slovak.
// Every question has 4 choices, the right one first (the game shuffles them), a level
// (1 easy … 4 very hard) and the country it is about (null: Europe in general).
// Writes output/questions.json and prints a report. Run: node pipeline/hranice/02-questions.mjs [CODE …]
import { readJson, writeJson } from "../lib.mjs";
import { COUNTRIES, SEA } from "./countries.mjs";

const DIR = new URL(".", import.meta.url).pathname;
const facts = readJson(DIR + "output/facts.json");

// ---------- small helpers ----------

/** the same random numbers on every run: the questions only change when the facts do */
let seed = 20261213;
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const shuffle = (list) =>
  list
    .map((x) => [random(), x])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const lowerFirst = (s) => s[0].toLowerCase() + s.slice(1);
const byQid = new Map(COUNTRIES.map((c) => [c.qid, c]));
const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));
/** a country as a choice: "Netherlands", "Holandsko" */
const countryName = (c) => ({
  en: c.en.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase()),
  sk: c.sk,
});

/** A thing's names; sk falls back to the shared name, and to English only where `english` allows. */
function names(row, english = true) {
  const en = row.en ?? row.mul;
  const sk = row.sk ?? row.mul ?? (english ? en : undefined);
  return en && sk ? { en, sk } : null;
}

/**
 * Not overseas (Réunion is France too): in Europe, the Canaries and Svalbard included. All of
 * Russia counts for questions about Russia, only its European part for those about Europe.
 */
let strictEurope = false;
function inEurope(r) {
  const m = /POINT\(([-\d.]+) ([-\d.]+)\)/i.exec(r.coord ?? "");
  if (!m) return true;
  const [lon, lat] = [+m[1], +m[2]];
  if (r.country === "Q159" && !strictEurope) return true;
  return (
    lat >= 27 &&
    lat <= 82 &&
    lon >= -32 &&
    lon <= (r.country === "Q159" ? 60 : 70)
  );
}

/** rows of one fact, merged per country and thing, the most famous first */
function rows(kind, { english = true, minLinks = 0 } = {}) {
  const merged = new Map();
  for (const r of facts[kind]) {
    const key = r.country + " " + r.v;
    const old = merged.get(key) ?? {};
    merged.set(key, {
      ...r,
      ...Object.fromEntries(Object.entries(old).filter(([, v]) => v != null)),
    });
  }
  return [...merged.values()]
    .map((r) => ({
      ...r,
      links: +(r.links ?? 0),
      n: r.n == null ? null : +r.n,
      names: names(r, english),
    }))
    .filter(
      (r) =>
        r.names && byQid.has(r.country) && r.links >= minLinks && inEurope(r),
    )
    .sort((a, b) => b.links - a.links);
}

// ---------- the map: which countries are near (for believable wrong answers) ----------

const border = new Map(COUNTRIES.map((c) => [c.code, new Set()]));
for (const r of facts.neighbour) {
  const a = byQid.get(r.country),
    b = byQid.get(r.v);
  if (a && b) (border.get(a.code).add(b.code), border.get(b.code).add(a.code));
}
const near = new Map(
  COUNTRIES.map((c) => [c.code, new Set(border.get(c.code))]),
);
for (const [a, b] of SEA) (near.get(a).add(b), near.get(b).add(a));
/** countries 1, then 2, then 3 steps away */
function rings(code) {
  const seen = new Set([code]);
  const out = [];
  let ring = [code];
  for (let step = 0; step < 3; step++) {
    ring = [...new Set(ring.flatMap((c) => [...near.get(c)]))].filter(
      (c) => !seen.has(c),
    );
    ring.forEach((c) => seen.add(c));
    out.push(ring);
  }
  out.push(COUNTRIES.map((c) => c.code).filter((c) => !seen.has(c)));
  return out;
}

// ---------- questions ----------

const questions = [];
const usedItems = new Set();
/**
 * choices: { en, sk }[], the right one first. Wrong answers must differ from the right one and from
 * each other in both languages.
 */
function add(country, kind, level, item, text, choices, extra = {}, fame = 0) {
  if (choices.length < 4) return false;
  if (questions.some((q) => q.id === `${country ?? "EU"}-${kind}-${item}`))
    return false;
  const four = choices.slice(0, 4);
  for (const lang of ["en", "sk"])
    if (new Set(four.map((c) => norm(c[lang]))).size < 4) return false;
  questions.push({
    id: `${country ?? "EU"}-${kind}-${item}`,
    country,
    level,
    kind,
    item,
    fame,
    en: { q: text.en, choices: four.map((c) => c.en) },
    sk: { q: text.sk, choices: four.map((c) => c.sk) },
    topic: HISTORY_KINDS.has(kind) ? "history" : "general",
    ...typedFor(kind, country, choices[0], item),
    ...extra,
  });
  return true;
}
/** kinds about the past: the game asks 2 of these for 1 of the others */
const HISTORY_KINDS = new Set([
  "inYU",
  "inSU",
  "inCS",
  "inAH",
  "eu",
  "nato",
  "battle",
  "battleWhere",
  "battleYear",
  "eventWhere",
  "eventYear",
  "leader",
  "leaderOf",
  "oldState",
  "oldStateEnd",
  "oldStateStart",
  "first",
  "last",
  "inFederation",
  "notInFederation",
  "historyYear",
]);
/** answers that a player may type instead of choosing: a country, a capital (by its country's code) */
const ANSWERS_A_COUNTRY = /Of$|^(battleWhere|eventWhere|leaderOf|oldState)$/;
function typedFor(kind, country, right) {
  if (kind === "capital") return { typed: { kind: "capital", code: country } };
  if ((kind === "eu" || kind === "nato") && /^\d{4}$/.test(right.en))
    return { typed: { kind: "year", year: +right.en, tol: 0 } };
  if (ANSWERS_A_COUNTRY.test(kind) && kind !== "regionOf") {
    const code = COUNTRIES.find((c) => countryName(c).en === right.en)?.code;
    if (code) return { typed: { kind: "country", code } };
  }
  return {};
}

/**
 * Wrong answers near the right one: from close countries first, similar in fame (`links`), and none
 * that is right as well (`isRight`) or looks almost the same.
 */
function wrongNear(code, pool, right, isRight, count = 3) {
  const taken = [right.names];
  const out = [];
  const similar = (a, b) => {
    const x = norm(a),
      y = norm(b);
    return (
      x === y ||
      x.slice(0, 5) === y.slice(0, 5) ||
      x.includes(y) ||
      y.includes(x)
    );
  };
  for (const ring of rings(code)) {
    const options = pool
      .filter((p) => ring.includes(byQid.get(p.country).code) && !isRight(p))
      .sort(
        (a, b) =>
          Math.abs(Math.log((a.links + 5) / (right.links + 5))) -
          Math.abs(Math.log((b.links + 5) / (right.links + 5))),
      );
    for (const p of options
      .slice(0, 8 + out.length * 2)
      .sort(() => random() - 0.5)) {
      if (out.length >= count) break;
      if (
        taken.some(
          (t) => similar(t.en, p.names.en) || similar(t.sk, p.names.sk),
        )
      )
        continue;
      taken.push(p.names);
      out.push(p.names);
    }
    if (out.length >= count) break;
  }
  return out;
}
/** wrong countries for "In which country is …": neighbours first, `notIn` excluded */
function wrongCountries(code, notIn = new Set()) {
  const out = [];
  for (const ring of rings(code)) {
    for (const c of shuffle(ring))
      if (!notIn.has(c) && out.length < 3) out.push(countryName(byCode.get(c)));
    if (out.length >= 3) break;
  }
  return out;
}

/** how famous → how hard: known in 100+ Wikipedias is easy */
const levelOf = (links, harder = 0) =>
  Math.min(
    4,
    (links >= 100 ? 1 : links >= 60 ? 2 : links >= 40 ? 3 : 4) + harder,
  );

// ---------- the facts every country has ----------

const capitals = rows("capital");
const CURRENCY_MIN = 55; // leaves out the CFP franc (French overseas) and old currencies
const currencies = rows("currency", { minLinks: CURRENCY_MIN }).map((r) => ({
  ...r,
  names: { en: r.names.en, sk: lowerFirst(r.names.sk).replace(/^nový /, "") },
}));
const languages = rows("language", { minLinks: 100 }).map((r) => ({
  ...r,
  names: { en: r.names.en, sk: lowerFirst(r.names.sk) },
}));
// Cyprus: Wikidata names "Modern Greek", which has few links; Greek is official there
const greek = languages.find((l) => l.v === "Q9129" || l.names.en === "Greek");
if (greek && !languages.some((l) => l.country === "Q229" && l.v === greek.v))
  languages.push({ ...greek, country: "Q229" });
const domains = rows("domain").filter((r) => /^\.[a-z]{2}$/.test(r.names.en));
const phones = facts.phone
  .filter((r) => byQid.has(r.country))
  .map((r) => ({ ...r, names: { en: r.v, sk: r.v }, links: 50 }));
const highest = rows("highest", { minLinks: 30 }).filter(
  (r) => r.country !== "Q55",
); // NL: Wikidata names a Caribbean peak
const number = (kind) => new Map(facts[kind].map((r) => [r.country, +r.v]));
const population = number("population");
const area = number("area");
const joined = (org) =>
  new Map(
    facts.joined
      .filter((r) => r.org === org)
      .map((r) => [r.country, +r.v.slice(0, 4)]),
  );
// the founders: 1958, when the treaty took effect (Wikidata has 1957 for some, 1958 for others)
const eu = new Map(
  [...joined("Q458")].map(([k, y]) => [k, y === 1957 ? 1958 : y]),
);
const nato = joined("Q7184");

/** members today (the United Kingdom left) */
const EU = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(
    " ",
  ),
);

const fmt = {
  millions: (n) => {
    const m = n / 1e6;
    const s = m >= 10 ? String(Math.round(m)) : m.toFixed(1);
    return { en: `${s} million`, sk: `${s.replace(".", ",")} mil.` };
  },
  km2: (n) => {
    const r = Number(n.toPrecision(2));
    return {
      en: `${r.toLocaleString("en")} km²`,
      sk: `${r.toLocaleString("en").replace(/,/g, " ")} km²`,
    };
  },
};
/** 4 amounts: the right one and 3 at clearly different sizes, around it */
function amounts(value, format) {
  const ratios = shuffle([
    [0.25, 0.5, 2],
    [0.5, 2, 4],
    [0.33, 2.5, 5],
    [0.2, 0.45, 2.2],
  ])[0];
  return [format(value), ...ratios.map((r) => format(value * r))];
}
const t = (en, sk) => ({ en, sk });

for (const c of COUNTRIES) {
  const { code, qid } = c;
  const name = countryName(c);
  const capital = capitals.find((r) => r.country === qid);
  if (capital) {
    usedItems.add(code + capital.v);
    add(
      code,
      "capital",
      1,
      capital.v,
      t(`What is the capital of ${c.en}?`, `Aké je hlavné mesto ${c.gen}?`),
      [
        capital.names,
        ...wrongNear(code, capitals, capital, (p) => p.v === capital.v),
      ],
    );
    add(
      code,
      "capitalOf",
      1,
      capital.v + "r",
      t(
        `${capital.names.en} is the capital of which country?`,
        `${capital.names.sk} je hlavné mesto ktorej krajiny?`,
      ),
      [name, ...wrongCountries(code)],
    );
  }
  const currency = currencies.find((r) => r.country === qid);
  if (currency) {
    const mine = new Set(
      currencies.filter((r) => r.country === qid).map((r) => r.v),
    );
    const others = [
      ...new Map(
        currencies.filter((r) => !mine.has(r.v)).map((r) => [r.v, r]),
      ).values(),
    ];
    add(
      code,
      "currency",
      1,
      currency.v,
      t(`Which currency is used in ${c.en}?`, `Akou menou sa platí ${c.loc}?`),
      [currency.names, ...wrongNear(code, others, currency, () => false)],
    );
  }
  const official = languages.filter((r) => r.country === qid);
  // one question per official language (Finland: Finnish and Swedish)
  const mine = new Set(official.map((r) => r.v));
  const others = [
    ...new Map(
      languages.filter((r) => !mine.has(r.v)).map((r) => [r.v, r]),
    ).values(),
  ];
  for (const right of official.slice(0, 3))
    add(
      code,
      "language",
      1,
      right.v,
      official.length > 1
        ? t(
            `Which of these languages is official in ${c.en}?`,
            `Ktorý z týchto jazykov je úradný ${c.loc}?`,
          )
        : t(
            `What is the official language of ${c.en}?`,
            `Aký je úradný jazyk ${c.loc}?`,
          ),
      [right.names, ...wrongNear(code, others, right, () => false)],
    );
  // neighbours: one question each, wrong answers are countries two steps away
  for (const n of shuffle([...border.get(code)]).slice(0, 4)) {
    const far = rings(code)[1].filter((x) => x !== n);
    const wrong = shuffle(far)
      .slice(0, 3)
      .map((x) => countryName(byCode.get(x)));
    add(
      code,
      "neighbour",
      1,
      n,
      t(
        `Which of these countries borders ${c.en}?`,
        `Ktorá z týchto krajín je susedom ${c.gen}?`,
      ),
      [countryName(byCode.get(n)), ...wrong],
    );
  }
  const flag = facts.flag.find((r) => r.country === qid);
  if (flag) {
    const wrong = wrongCountries(code).map(
      (w) => COUNTRIES.find((x) => countryName(x).en === w.en).code,
    );
    // the choices are pictures: the game shows the flag files, the names are for the report
    add(
      code,
      "flag",
      1,
      "flag",
      t(`Which is the flag of ${c.en}?`, `Ktorá je vlajka ${c.gen}?`),
      [code, ...wrong].map((x) => ({
        en: countryName(byCode.get(x)).en,
        sk: byCode.get(x).sk,
      })),
      { flags: [code, ...wrong] },
    );
    add(
      code,
      "flagOf",
      1,
      "flagr",
      t("Whose flag is this?", "Čia je táto vlajka?"),
      [name, ...wrongCountries(code)],
      { flag: code },
    );
  }
  const domain = domains.find((r) => r.country === qid);
  if (domain)
    add(
      code,
      "domain",
      2,
      "domain",
      t(
        `What is the internet domain of ${c.en}?`,
        `Aká je internetová doména ${c.gen}?`,
      ),
      [
        domain.names,
        ...wrongNear(code, domains, domain, (p) => p.country === qid),
      ],
    );
  const phone = phones.find((r) => r.country === qid);
  if (phone)
    add(
      code,
      "phone",
      3,
      "phone",
      t(
        `What is the phone code of ${c.en}?`,
        `Aká je telefónna predvoľba ${c.gen}?`,
      ),
      [
        phone.names,
        ...wrongNear(code, phones, phone, (p) => p.country === qid),
      ],
    );
  const top = highest.find((r) => r.country === qid);
  if (top) {
    usedItems.add(code + top.v);
    add(
      code,
      "highest",
      top.links >= 60 ? 2 : 3,
      top.v,
      t(
        `What is the highest mountain of ${c.en}?`,
        `Ktorý vrch je najvyšší ${c.loc}?`,
      ),
      [top.names, ...wrongNear(code, highest, top, (p) => p.v === top.v)],
    );
  }
  if (population.has(qid))
    add(
      code,
      "population",
      3,
      "population",
      t(
        `About how many people live in ${c.en}?`,
        `Koľko ľudí približne žije ${c.loc}?`,
      ),
      amounts(population.get(qid), fmt.millions),
    );
  if (area.has(qid))
    add(
      code,
      "area",
      4,
      "area",
      t(`How big is ${c.en}?`, `Akú rozlohu má ${c.sk}?`),
      amounts(area.get(qid), fmt.km2),
    );
  const years = (map) => [...new Set(map.values())];
  if (eu.has(qid) && EU.has(code)) {
    const y = eu.get(qid);
    add(
      code,
      "eu",
      3,
      "eu",
      t(
        `Since which year has ${c.en} been in the EU (or its forerunner)?`,
        `Odkedy je ${c.sk} v EÚ (alebo v jej predchodcovi)?`,
      ),
      [y, ...shuffle(years(eu).filter((x) => x !== y)).slice(0, 3)].map((x) =>
        t(String(x), String(x)),
      ),
    );
  }
  if (nato.has(qid)) {
    const y = nato.get(qid);
    add(
      code,
      "nato",
      4,
      "nato",
      t(
        `Since which year has ${c.en} been in NATO?`,
        `Odkedy je ${c.sk} v NATO?`,
      ),
      [y, ...shuffle(years(nato).filter((x) => x !== y)).slice(0, 3)].map((x) =>
        t(String(x), String(x)),
      ),
    );
  }
  // regions and their capitals, when the region isn't named after its capital
  const regions = rows("regions").filter(
    (r) => r.country === qid && (r.rsk ?? r.rmul) && (r.ren ?? r.rmul),
  );
  const seats = regions.map((r) => ({
    ...r,
    region: { en: r.ren ?? r.rmul, sk: r.rsk ?? r.rmul },
  }));
  for (const r of seats
    .filter(
      (r) =>
        r.v !== capital?.v &&
        !norm(r.region.sk).includes(norm(r.names.sk).slice(0, 4)),
    )
    .slice(0, 4)) {
    const wrong = shuffle(seats.filter((x) => x.v !== r.v))
      .slice(0, 3)
      .map((x) => x.names);
    add(
      code,
      "region",
      r.links >= 150 ? 3 : 4,
      r.r,
      t(
        `What is the capital of ${r.region.en}?`,
        `Aké je hlavné mesto regiónu ${r.region.sk}?`,
      ),
      [r.names, ...wrong],
    );
  }
}

// ---------- things in a country: "Which of these … is in X?" and "In which country is …?" ----------

const CAMPS = /concentration|extermination|camp|ghetto|memorial/i;
const DULL =
  /observatory|organi[sz]ation|headquarters|airport|route|autostrada|motorway|highway|railway|station|metro|line\b|road|canal|tunnel|university|library|bank|school|hospital|arena$|power|dam\b|pipeline|port of/i;
const GENERIC =
  /^(the )?((main|old|grand|royal|national|presidential|central|new|great|town|city|market|old town) )*(square|theat(re|er)|palace|museum|hall|bridge|church|cathedral|castle|tower|park|market|gate|town hall|opera( house)?|stadium)$/i;
const NOT_A_COMPANY =
  /universit|college|school|bank|library|museum|acad[eé]m|[eé]cole|polytechn|hochschule|eth zurich|institut|agency|ministry|council|court|parliament|police|army|national|federal|central|society|foundation|press$|league|liga|ligue|serie a|bundesliga|premier|eredivisie|\bA?F\.?C\b|football|calcio|club|sport|\bHEC\b|business school|hautes [eé]tudes/i;
/** Wikidata's "origin" isn't always what people know (the hamburger is American to most) */
const DISPUTED_FOOD =
  /^(hamburger|fries|french fries|croissant|frankfurter|yeast extract|Berliner)$/i;
/** one thing, one kind: Ajax is a club, not a company; Pardubice a city, not a company */
const kindOfThing = new Map();

/** people born where their citizenship doesn't fit (before 1945: the borders moved) */
const HISTORIC = {
  Q43287: "DE",
  Q41304: "DE",
  Q7318: "DE",
  Q27306: "DE",
  Q713750: "DE",
  Q16957: "DE",
  Q15180: "RU",
  Q34266: "RU",
  Q171150: "HU",
  Q172579: "IT",
  Q131964: "AT",
};
const citizenOf = new Map();
for (const r of facts.citizens) {
  const key = r.v + " " + r.country;
  const set = citizenOf.get(key) ?? new Set();
  for (const x of [r.cit, r.next]) {
    const code = byQid.get(x)?.code ?? HISTORIC[x];
    if (code) set.add(code);
  }
  citizenOf.set(key, set);
}
const bornHere = (p) => {
  const set = citizenOf.get(p.v + " " + p.country);
  const code = byQid.get(p.country).code;
  if (!set || !set.size || set.has(code)) return true;
  return p.born && +p.born.slice(0, 4) >= 1945;
};

/** a thing that belongs to more than one of our countries (except rivers and peaks) is left out */
const single = (list) => {
  const count = new Map();
  for (const r of list) count.set(r.v, (count.get(r.v) ?? 0) + 1);
  return list.filter((r) => count.get(r.v) === 1);
};

const KINDS = [
  {
    kind: "city",
    take: 30,
    list: rows("cities").filter((r) => r.n >= 30000),
    fwd: (c) =>
      t(
        `Which of these cities is in ${c.en}?`,
        `Ktoré z týchto miest je ${c.loc}?`,
      ),
    // "leží mesto": Slovak names like Košice are plural
    back: (x) =>
      t(`In which country is ${x.en}?`, `V ktorej krajine leží mesto ${x.sk}?`),
  },
  {
    kind: "person",
    take: 45,
    list: single(rows("people"))
      .filter(bornHere)
      .filter((r) => !/^Q\d+$/.test(r.names.en)),
    fwd: (c) =>
      t(`Who of these was born in ${c.en}?`, `Kto z nich sa narodil ${c.loc}?`),
    back: (x) =>
      t(
        `In which country was ${x.en} born?`,
        `Z ktorej krajiny pochádza ${x.sk}?`,
      ),
  },
  {
    kind: "landmark",
    take: 25,
    english: false,
    list: single(rows("landmarks", { english: false })).filter(
      (r) =>
        !CAMPS.test(r.names.en) &&
        !DULL.test(r.names.en) &&
        !GENERIC.test(r.names.en),
    ),
    fwd: (c) =>
      t(
        `Which of these places is in ${c.en}?`,
        `Ktoré z týchto miest nájdeš ${c.loc}?`,
      ),
  },
  {
    kind: "park",
    take: 6,
    harder: 1,
    list: single(rows("parks", { english: false })),
    fwd: (c) =>
      t(
        `Which of these national parks is in ${c.en}?`,
        `Ktorý z týchto národných parkov je ${c.loc}?`,
      ),
  },
  {
    kind: "lake",
    take: 8,
    harder: 1,
    list: rows("lakes", { english: false }),
    fwd: (c) =>
      t(
        `Which of these lakes is in ${c.en}?`,
        `Ktoré z týchto jazier je ${c.loc}?`,
      ),
  },
  {
    kind: "island",
    take: 8,
    harder: 1,
    list: single(rows("islands", { english: false })),
    fwd: (c) =>
      t(
        `Which of these islands belongs to ${c.en}?`,
        `Ktorý z týchto ostrovov je súčasťou ${c.gen}?`,
      ),
    back: (x) =>
      t(
        `Which country does the island of ${x.en} belong to?`,
        `Ku ktorej krajine patrí ostrov ${x.sk}?`,
      ),
  },
  {
    kind: "mountain",
    take: 10,
    list: rows("mountains", { minLinks: 20, english: false }),
    fwd: (c) =>
      t(
        `Which of these mountains is in ${c.en}?`,
        `Ktorý z týchto vrchov je ${c.loc}?`,
      ),
    // no "In which country is …": many peaks stand on a border
    back: null,
  },
  {
    kind: "river",
    take: 10,
    list: rows("rivers", { minLinks: 30 }),
    fwd: (c) =>
      t(
        `Which of these rivers flows through ${c.en}?`,
        `Ktorá z týchto riek tečie ${c.loc}?`,
      ),
    // no "Which countries does it flow through": Wikidata doesn't list every country of a river
    back: null,
  },
  {
    kind: "company",
    take: 15,
    list: single(rows("companies")).filter(
      (r) => !NOT_A_COMPANY.test(r.names.en),
    ),
    fwd: (c) =>
      t(
        `Which of these companies comes from ${c.en}?`,
        `Ktorá z týchto firiem pochádza ${c.from}?`,
      ),
    back: (x) =>
      t(
        `Which country does ${x.en} come from?`,
        `Z ktorej krajiny pochádza firma ${x.sk}?`,
      ),
  },
  {
    kind: "club",
    take: 10,
    list: single(rows("clubs")).filter(
      (r) => !/national|team/i.test(r.names.en),
    ),
    fwd: (c) =>
      t(
        `Which of these football clubs is from ${c.en}?`,
        `Ktorý z týchto futbalových klubov je ${c.from}?`,
      ),
    back: (x) =>
      t(
        `Which country is the football club ${x.en} from?`,
        `Z ktorej krajiny je futbalový klub ${x.sk}?`,
      ),
  },
  {
    kind: "food",
    take: 10,
    // Slovak food names are written small (viedenský rezeň), unless English writes them big too
    list: single(rows("food", { english: false, minLinks: 25 }))
      .filter((r) => !DISPUTED_FOOD.test(r.names.en))
      .map((r) => ({
        ...r,
        names: {
          en: r.names.en,
          sk:
            r.names.en[0] === r.names.en[0].toLowerCase()
              ? lowerFirst(r.names.sk)
              : r.names.sk,
        },
      })),
    fwd: (c) =>
      t(
        `Which of these foods or drinks comes from ${c.en}?`,
        `Čo z tohto pochádza ${c.from}?`,
      ),
    // "– odkiaľ to je": names like špagety are plural
    back: (x) =>
      t(
        `Where does ${x.en} come from?`,
        `${x.sk[0].toUpperCase() + x.sk.slice(1)} – z ktorej krajiny to pochádza?`,
      ),
  },
];

// a thing found by several kinds belongs to the first of these: Pardubice is a city, Ajax a club
const PRECEDENCE = [
  "city",
  "club",
  "company",
  "person",
  "island",
  "lake",
  "mountain",
  "river",
  "park",
  "landmark",
  "food",
];
for (const kind of PRECEDENCE)
  for (const r of KINDS.find((k) => k.kind === kind).list)
    if (!kindOfThing.has(r.v)) kindOfThing.set(r.v, kind);
for (const k of KINDS)
  k.list = k.list.filter((r) => kindOfThing.get(r.v) === k.kind);

for (const { kind, take, list, fwd, back, harder = 0 } of KINDS) {
  const inCountry = new Map();
  for (const r of list)
    inCountry.set(
      r.v,
      new Set([...(inCountry.get(r.v) ?? []), byQid.get(r.country).code]),
    );
  for (const c of COUNTRIES) {
    const mine = list
      .filter((r) => r.country === c.qid && !usedItems.has(c.code + r.v))
      .slice(0, take);
    const mineNames = new Set(
      list.filter((r) => r.country === c.qid).map((r) => norm(r.names.en)),
    );
    for (const r of mine) {
      usedItems.add(c.code + r.v);
      const level = levelOf(r.links, harder);
      add(
        c.code,
        kind,
        level,
        r.v,
        fwd(c),
        [
          r.names,
          ...wrongNear(
            c.code,
            list,
            r,
            (p) =>
              inCountry.get(p.v).has(c.code) || mineNames.has(norm(p.names.en)),
          ),
        ],
        {},
        r.links,
      );
      if (back === null) continue;
      const where =
        back?.(r.names) ??
        t(
          `In which country is ${r.names.en}?`,
          `V ktorej krajine je ${r.names.sk}?`,
        );
      add(
        c.code,
        kind + "Of",
        level,
        r.v + "r",
        where,
        [countryName(c), ...wrongCountries(c.code, inCountry.get(r.v))],
        {},
        r.links,
      );
    }
  }
}

for (const q of questions)
  if (q.kind.startsWith("person")) {
    const p = facts.people.find((r) => r.v === q.item.replace(/r$/, ""));
    if (p?.born && +p.born.slice(0, 4) < 1900) q.topic = "history";
  }

// ---------- Europe in general ----------

const LANDLOCKED = new Set("AT CH CZ SK HU RS MK MD BY LU".split(" "));
const EURO = new Set(
  currencies
    .filter((r) => r.v === "Q4916")
    .map((r) => byQid.get(r.country).code),
);
// by hand: Wikidata's member lists miss some (Denmark)
const NATO = new Set(
  "AL BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LT LU ME NL MK NO PL PT RO SK SI ES SE GB".split(
    " ",
  ),
);
const codes = COUNTRIES.map((c) => c.code);
const named = (code) => countryName(byCode.get(code));
const europeSeen = new Set();

/** "Which of these … the most?": the bigger the gap to the runner-up, the easier */
function most(kind, text, pool, count, { format } = {}) {
  let made = 0;
  for (let tries = 0; made < count && tries < count * 20; tries++) {
    const four = shuffle(pool)
      .slice(0, 4)
      .sort((a, b) => b.value - a.value);
    if (four.length < 4) return;
    const key =
      kind +
      four
        .map((x) => x.id)
        .sort()
        .join();
    if (europeSeen.has(key)) continue;
    europeSeen.add(key);
    const ratio = four[0].value / four[1].value;
    const level = ratio >= 2.5 ? 1 : ratio >= 1.6 ? 2 : ratio >= 1.25 ? 3 : 4;
    const choices = four.map((x) =>
      format ? { en: `${x.names.en}`, sk: `${x.names.sk}` } : x.names,
    );
    if (
      add(
        null,
        kind,
        level,
        four.map((x) => x.id).join("-"),
        text,
        choices,
        {},
        1000 - level,
      )
    )
      made++;
  }
}
/** "Which of these countries is (not) …": one that is, three that aren't (or the other way round) */
function oneOf(kind, text, yes, no, count) {
  let made = 0;
  for (let tries = 0; made < count && tries < count * 20; tries++) {
    const right = shuffle(yes)[0];
    const wrong = shuffle(no).slice(0, 3);
    const key = kind + right + wrong.sort().join();
    if (wrong.length < 3 || europeSeen.has(key)) continue;
    europeSeen.add(key);
    // near the right one = harder: a neighbour that isn't in the EU is easy to mix up
    const close = wrong.filter((w) => near.get(right).has(w)).length;
    if (
      add(
        null,
        kind,
        close >= 2 ? 2 : 1,
        right + "-" + wrong.join("-"),
        text,
        [right, ...wrong].map(named),
        {},
        1000 - close,
      )
    )
      made++;
  }
}

const countryPool = (values) =>
  codes
    .filter((c) => values.has(byCode.get(c).qid))
    .map((c) => ({
      id: c,
      names: named(c),
      value: values.get(byCode.get(c).qid),
    }));
most(
  "mostPeople",
  t(
    "Which of these countries has the most inhabitants?",
    "Ktorá z týchto krajín má najviac obyvateľov?",
  ),
  countryPool(population),
  160,
);
most(
  "largest",
  t(
    "Which of these countries is the largest?",
    "Ktorá z týchto krajín je najväčšia?",
  ),
  countryPool(area),
  160,
);
const notIn = (set) => codes.filter((c) => !set.has(c));
oneOf(
  "inEu",
  t("Which of these countries is in the EU?", "Ktorá z týchto krajín je v EÚ?"),
  [...EU],
  notIn(EU),
  40,
);
oneOf(
  "notEu",
  t(
    "Which of these countries is not in the EU?",
    "Ktorá z týchto krajín nie je v EÚ?",
  ),
  notIn(EU),
  [...EU],
  60,
);
oneOf(
  "euro",
  t(
    "Which of these countries pays with the euro?",
    "Ktorá z týchto krajín platí eurom?",
  ),
  [...EURO],
  notIn(EURO),
  40,
);
oneOf(
  "noEuro",
  t(
    "Which of these countries does not pay with the euro?",
    "Ktorá z týchto krajín neplatí eurom?",
  ),
  notIn(EURO),
  [...EURO],
  50,
);
oneOf(
  "landlocked",
  t(
    "Which of these countries has no sea coast?",
    "Ktorá z týchto krajín nemá more?",
  ),
  [...LANDLOCKED],
  notIn(LANDLOCKED),
  60,
);
oneOf(
  "coast",
  t(
    "Which of these countries lies on the sea?",
    "Ktorá z týchto krajín leží pri mori?",
  ),
  notIn(LANDLOCKED),
  [...LANDLOCKED],
  30,
);
oneOf(
  "notNato",
  t(
    "Which of these countries is not in NATO?",
    "Ktorá z týchto krajín nie je v NATO?",
  ),
  notIn(NATO),
  [...NATO],
  40,
);

const thingPool = (kind, minLinks, english) => [
  ...new Map(
    rows(kind, { minLinks, english })
      .filter((r) => r.n > 0)
      .map((r) => [r.v, { id: r.v, names: r.names, value: r.n }]),
  ).values(),
];
strictEurope = true;
most(
  "longestRiver",
  t(
    "Which of these rivers is the longest?",
    "Ktorá z týchto riek je najdlhšia?",
  ),
  thingPool("rivers", 60, false),
  100,
);
most(
  "highestMountain",
  t(
    "Which of these mountains is the highest?",
    "Ktorý z týchto vrchov je najvyšší?",
  ),
  thingPool("mountains", 45, false),
  100,
);
most(
  "biggestCity",
  t(
    "Which of these cities has the most inhabitants?",
    "Ktoré z týchto miest má najviac obyvateľov?",
  ),
  thingPool("cities", 120, true),
  140,
);

await import("./history.mjs").then((m) =>
  m.history({
    add,
    rows,
    facts,
    wrongNear,
    wrongCountries,
    countryName,
    byQid,
    byCode,
    rings,
    near,
    shuffle,
    random,
    norm,
    t,
    levelOf,
    codes,
    named,
    oneOf,
  }),
);

// ---------- levels ----------
// So far `level` says how famous the answer is. Every country gets the same mix: of its questions
// the best known 55% are easy, then 25% medium, 15% hard and 5% very hard; the order is the fame
// level first, then the number of Wikipedias writing about the thing.
const SHARES = [0.55, 0.25, 0.15, 0.05];
for (const [c, topic] of [...COUNTRIES.map((c) => c.code), null].flatMap(
  (c) => [
    [c, "history"],
    [c, "general"],
  ],
)) {
  if (c === null && topic === "general") continue; // Europe in general: its levels are already set
  const mine = questions
    .filter((q) => q.country === c && q.topic === topic)
    .sort((a, b) => a.level - b.level || b.fame - a.fame);
  let at = 0;
  SHARES.forEach((share, i) => {
    const end =
      i === SHARES.length - 1
        ? mine.length
        : at + Math.round(share * mine.length);
    for (; at < end; at++) mine[at].level = i + 1;
  });
}
for (const q of questions) delete q.fame;

// ---------- report ----------

writeJson(DIR + "output/questions.json", questions);
const show = process.argv.slice(2);
const pct = (n, all) => `${Math.round((n / all) * 100)}%`;
console.log(
  `${questions.length} questions; history ${questions.filter((q) => q.topic === "history").length}; can be typed ${questions.filter((q) => q.typed).length}`,
);
const lv = (list) =>
  [1, 2, 3, 4].map((l) => list.filter((q) => q.level === l).length);
const all = lv(questions);
console.log(
  `levels: easy ${all[0]} (${pct(all[0], questions.length)}), medium ${all[1]} (${pct(all[1], questions.length)}), hard ${all[2]} (${pct(all[2], questions.length)}), very hard ${all[3]} (${pct(all[3], questions.length)})`,
);
{
  const e = questions.filter((q) => !q.country);
  console.log(
    `Europe in general: ${e.length} (${lv(e).join("/")}) ·`,
    Object.entries(Object.groupBy(e, (q) => q.kind))
      .map(([k, v]) => `${k} ${v.length}`)
      .join(", "),
  );
}
console.log("per country (easy/medium/hard/very hard):");
console.log(
  COUNTRIES.map((c) => {
    const l = lv(questions.filter((q) => q.country === c.code));
    return `${c.code} ${l.reduce((a, b) => a + b)} (${l.join("/")})`;
  }).join(" · "),
);
console.log(
  "history per country:",
  COUNTRIES.map(
    (c) =>
      `${c.code} ${questions.filter((q) => q.country === c.code && q.topic === "history").length}`,
  ).join(" · "),
);
for (const code of show) {
  for (const level of [1, 2, 3, 4]) {
    console.log(`\n=== ${code}, level ${level}`);
    for (const q of questions.filter(
      (q) => (q.country ?? "EU") === code && q.level === level,
    ))
      console.log(
        `  [${q.kind}${q.topic === "history" ? " H" : ""}${q.typed ? " T:" + (q.typed.code ?? q.typed.year) : ""}] ${q.en.q} → ${q.en.choices[0]} (${q.en.choices.slice(1).join(", ")})\n      ${q.sk.q} → ${q.sk.choices[0]} (${q.sk.choices.slice(1).join(", ")})`,
      );
  }
}
