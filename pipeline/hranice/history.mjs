import { DATE_ARTICLES } from "./date-articles.mjs";
// Hranice: history questions, called by 02-questions.mjs (which owns add() and the helpers).
// From Wikidata: battles, wars, revolutions and treaties, who led each country in which year,
// and states of the past. By hand: well-known dates and which countries were in which federation.

const NOW = 2026;
/** a Wikidata date's year; `endOf`: a state that ended on 31 December was gone the next year */
function yearOf(date, endOf = false) {
  const m = /^(-?)0*(\d+)-(\d\d)-(\d\d)/.exec(date ?? "");
  if (!m) return null;
  const y = (m[1] ? -1 : 1) * +m[2];
  return endOf && m[3] === "12" && m[4] === "31" ? y + 1 : y;
}
/** how far off a typed year may be: old dates are hard to know exactly */
export const tolerance = (y) =>
  y >= 1900 ? 0 : y >= 1500 ? 1 : y >= 1000 ? 3 : 10;
const fmtYear = (y) =>
  y < 0
    ? { en: `${-y} BC`, sk: `${-y} pred n. l.` }
    : { en: String(y), sk: String(y) };
const upperFirst = (s) => s[0].toUpperCase() + s.slice(1);
/** "Bitka pri Mantinei (362 pred Kr.)": a date in the name gives the answer away */
const clean = (s) => s.replace(/\s*\([^)]*\d[^)]*\)/g, "").trim();
/** a Slovak name that is only the English one ("Strategic Arms Limitation Talks") isn't Slovak */
const untranslated = (en, sk) => sk === en && en.split(" ").length >= 3;
/** a person's Slovak name: their own, the shared one, or the English one if it is just a name */
const personSk = (r) =>
  r.sk ??
  r.mul ??
  (r.en && !/ (of|the) |\b[IVX]+\b/.test(r.en) ? r.en : undefined);

export function history(h) {
  const {
    add,
    facts,
    wrongNear,
    wrongCountries,
    countryName,
    byQid,
    byCode,
    shuffle,
    random,
    norm,
    t,
    levelOf,
    codes,
    oneOf,
  } = h;

  /** 4 years: the right one and 3 others, far enough apart that a typed answer can't hit two */
  function years(y) {
    const step = y >= 1900 ? 3 : y >= 1500 ? 10 : y >= 1000 ? 25 : 50;
    const out = new Set();
    for (const k of shuffle([-3, -2, -1, 1, 2, 3])) {
      if (out.size >= 3) break;
      const jitter = Math.round((random() - 0.5) * (step / 2));
      const w = y + k * step + jitter;
      if (
        w !== y &&
        w <= NOW &&
        Math.abs(w - y) > tolerance(y) &&
        y < 0 === w < 0
      )
        out.add(w);
    }
    return [y, ...out].map(fmtYear);
  }
  const typedYear = (y) =>
    y >= 500 ? { typed: { kind: "year", year: y, tol: tolerance(y) } } : {};

  /** one row per thing, the countries it is in gathered */
  function merge(list) {
    const by = new Map();
    for (const r of list) {
      const old = by.get(r.v);
      if (!byQid.has(r.country)) continue;
      const code = byQid.get(r.country).code;
      if (old) {
        old.codes.add(code);
        for (const [k, v] of Object.entries(r))
          if (v != null && old[k] == null) old[k] = v;
      } else
        by.set(r.v, { ...r, links: +(r.links ?? 0), codes: new Set([code]) });
    }
    return [...by.values()];
  }
  const RECENT = 2013; // nothing that may still be going on
  /** a date written by hand below says it better: no second, automatic question about the year */
  const HAND = DATES.map((d) => norm(d[1]));
  const byHand = (name) =>
    norm(name).length > 6 &&
    HAND.some((h) => h.includes(norm(name).replace(/^(battleof|the)/, "")));

  // ---------- battles ----------
  const battles = merge(facts.battles)
    .filter(
      (r) => r.en && r.sk && !/^Q\d+$/.test(r.en) && !untranslated(r.en, r.sk),
    )
    .map((r) => ({
      ...r,
      year: yearOf(r.date ?? r.start),
      names: { en: clean(r.en), sk: upperFirst(clean(r.sk)) },
    }))
    .filter((r) => r.year !== null && r.year <= RECENT)
    .sort((a, b) => b.links - a.links);
  for (const b of battles) {
    const code = [...b.codes][0];
    const level = levelOf(b.links);
    const text = (en, sk) => t(`${b.names.en}: ${en}`, `${b.names.sk}: ${sk}`);
    // BC: Wikidata counts years differently from history books (no year 0)
    if (b.year > 0 && !byHand(b.names.en))
      add(
        code,
        "battleYear",
        level,
        b.v + "y",
        text(
          "in which year did it take place?",
          "v ktorom roku sa to odohralo?",
        ),
        years(b.year),
        typedYear(b.year),
        b.links,
      );
    if (b.codes.size === 1) {
      add(
        code,
        "battleWhere",
        level,
        b.v + "r",
        text(
          "in which of today's countries did it take place?",
          "v ktorej dnešnej krajine sa to odohralo?",
        ),
        [countryName(byCode.get(code)), ...wrongCountries(code)],
        {},
        b.links,
      );
      const pool = battles
        .filter((x) => !x.codes.has(code))
        .map((x) => ({ ...x, country: byCode.get([...x.codes][0]).qid }));
      add(
        code,
        "battle",
        level,
        b.v,
        t(
          `Which of these battles took place in ${byCode.get(code).en}?`,
          `Ktorá z týchto bitiek sa odohrala ${byCode.get(code).loc}?`,
        ),
        [
          b.names,
          ...wrongNear(
            code,
            pool,
            { ...b, country: byCode.get(code).qid },
            () => false,
          ),
        ],
        {},
        b.links,
      );
    }
  }

  // ---------- wars, revolutions, uprisings, coups, treaties ----------
  const WAR = "Q198",
    TREATY = new Set(["Q131569", "Q625298"]);
  const types = new Map();
  for (const r of facts.events)
    types.set(r.v, new Set([...(types.get(r.v) ?? []), r.type]));
  const events = merge(facts.events)
    .filter(
      (r) =>
        r.en &&
        r.sk &&
        !/^Q\d+$/.test(r.en) &&
        !untranslated(r.en, r.sk) &&
        !/convention|agreement|statute|protocol|accord|charter|talks/i.test(
          r.en,
        ),
    )
    .map((r) => {
      const kind = types.get(r.v).has(WAR)
        ? "war"
        : [...types.get(r.v)].some((x) => TREATY.has(x))
          ? "treaty"
          : "event";
      return {
        ...r,
        kind,
        year: yearOf(
          kind === "war" ? (r.start ?? r.date) : (r.date ?? r.start),
        ),
        names: { en: clean(r.en), sk: upperFirst(clean(r.sk)) },
      };
    })
    .filter(
      (r) =>
        r.year !== null &&
        r.year > 0 &&
        r.year <= RECENT &&
        !battles.some((b) => b.v === r.v),
    );
  for (const e of events) {
    const code = e.codes.size === 1 ? [...e.codes][0] : null;
    if (!code && e.links < 40) continue;
    const text = (en, sk) => t(`${e.names.en}: ${en}`, `${e.names.sk}: ${sk}`);
    const ask =
      e.kind === "war"
        ? text("in which year did it begin?", "v ktorom roku sa to začalo?")
        : e.kind === "treaty"
          ? text(
              "in which year was it signed?",
              "v ktorom roku to bolo podpísané?",
            )
          : text("in which year did it happen?", "v ktorom roku sa to stalo?");
    if (!byHand(e.names.en))
      add(
        code,
        "eventYear",
        levelOf(e.links),
        e.v + "y",
        ask,
        years(e.year),
        typedYear(e.year),
        e.links,
      );
    // where: only for what happens in one place (wars and treaties involve many countries)
    if (code && e.kind === "event")
      add(
        code,
        "eventWhere",
        levelOf(e.links),
        e.v + "r",
        text(
          "in which of today's countries did it take place?",
          "v ktorej dnešnej krajine sa to odohralo?",
        ),
        [countryName(byCode.get(code)), ...wrongCountries(code)],
        {},
        e.links,
      );
  }

  // ---------- which came first ----------
  // four dated events of a country's past (or Europe's), far enough apart to be told apart
  const dated = [...battles, ...events].filter((x) => x.year > 0);
  /** "zo Slovenska" → "Slovenska" */
  const of = (c) => c.from.replace(/^zo? /, "");
  const ORDER = [
    {
      kind: "first",
      pickFirst: (a, b) => a.year - b.year,
      ask: (c) =>
        c
          ? t(
              `Which of these from ${c.en}'s history happened first?`,
              `Čo z dejín ${of(c)} sa stalo najskôr?`,
            )
          : t("Which of these happened first?", "Čo z tohto sa stalo najskôr?"),
    },
    {
      kind: "last",
      pickFirst: (a, b) => b.year - a.year,
      ask: (c) =>
        c
          ? t(
              `Which of these from ${c.en}'s history happened last?`,
              `Čo z dejín ${of(c)} sa stalo najneskôr?`,
            )
          : t(
              "Which of these happened most recently?",
              "Čo z tohto sa stalo najneskôr?",
            ),
    },
  ];
  /** sets of 4 with years at least `gap` apart, each event used once per kind */
  function sets(list, n, gap) {
    const out = [];
    const used = new Set();
    for (let tries = 0; out.length < n && tries < n * 30; tries++) {
      const free = shuffle(list.filter((x) => !used.has(x.v)));
      const four = [];
      for (const x of free)
        if (
          four.every(
            (y) =>
              Math.abs(y.year - x.year) >= gap &&
              norm(y.names.en) !== norm(x.names.en),
          )
        ) {
          four.push(x);
          if (four.length === 4) break;
        }
      if (four.length < 4) break;
      four.forEach((x) => used.add(x.v));
      out.push(four);
    }
    return out;
  }
  for (const c of [...codes.map((code) => byCode.get(code)), null]) {
    const mine = c
      ? dated.filter((x) => x.codes.has(c.code))
      : dated.filter((x) => x.links >= 60);
    // each set once: by turns the first or the last
    sets(mine, c ? 16 : 80, c ? 15 : 40).forEach((four, i) => {
      const o = ORDER[i % 2];
      {
        const sorted = [...four].sort(o.pickFirst);
        const links = Math.min(...four.map((x) => x.links));
        add(
          c?.code ?? null,
          o.kind,
          Math.min(4, levelOf(links) + 1),
          o.kind +
            ":" +
            four
              .map((x) => x.v)
              .sort()
              .join(","),
          o.ask(c),
          sorted.map((x) => x.names),
          {},
          links,
        );
      }
    });
  }

  // ---------- who led the country ----------
  const terms = new Map(); // "SK state" → terms
  const ledWhere = new Map(); // person → countries they led
  for (const r of facts.leaders) {
    const c = byQid.get(r.country);
    const start = yearOf(r.start);
    const en = r.en ?? r.mul;
    const sk = personSk(r);
    if (!c || start === null || !en || !sk || /^Q\d+$/.test(en)) continue;
    const key = `${c.code} ${r.role}`;
    const list = terms.get(key) ?? [];
    if (!list.some((x) => x.v === r.v && x.start === start))
      list.push({
        v: r.v,
        start,
        end: r.end ? yearOf(r.end) : null,
        links: +r.links,
        names: { en, sk },
      });
    terms.set(key, list);
    ledWhere.set(r.v, new Set([...(ledWhere.get(r.v) ?? []), c.code]));
  }
  const asked = new Set();
  for (const [key, list] of terms) {
    const [code, role] = key.split(" ");
    const c = byCode.get(code);
    list.sort((a, b) => a.start - b.start);
    list.forEach(
      (x, i) =>
        (x.until =
          x.end ??
          list.slice(i + 1).find((n) => n.v !== x.v)?.start ??
          (i === list.length - 1 ? NOW : null)),
    );
    const famous = list.filter(
      (x) => x.links >= 20 && x.start >= 1450 && x.until !== null,
    );
    for (const x of famous) {
      if (asked.has(x.v + role)) continue;
      const y = Math.min(
        NOW - 1,
        x.start + Math.floor((x.until - x.start) / 2),
      );
      // only one person held the office that year
      const holders = new Set(
        list
          .filter(
            (o) =>
              o.start <= y &&
              (o.until ?? o.start) >= y &&
              (o.until ?? o.start) > o.start - 1,
          )
          .map((o) => o.v),
      );
      if (holders.size !== 1 || !holders.has(x.v) || y < x.start) continue;
      const others = [
        ...new Map(
          list
            .filter(
              (o) =>
                !holders.has(o.v) &&
                o.v !== x.v &&
                norm(o.names.en) !== norm(x.names.en),
            )
            .map((o) => [o.v, o]),
        ).values(),
      ].sort((a, b) => Math.abs(a.start - y) - Math.abs(b.start - y));
      const wrong = shuffle(others.slice(0, 7))
        .slice(0, 3)
        .map((o) => o.names);
      const level = levelOf(x.links, y < 1800 ? 1 : 0);
      const q =
        role === "state"
          ? t(
              `Who was head of state of ${c.en} in ${y}?`,
              `Kto stál v roku ${y} na čele ${c.gen}?`,
            )
          : t(
              `Who led the government of ${c.en} in ${y}?`,
              `Kto viedol v roku ${y} vládu ${c.gen}?`,
            );
      if (
        !add(
          code,
          "leader",
          level,
          x.v + role,
          q,
          [x.names, ...wrong],
          {},
          x.links,
        )
      )
        continue;
      asked.add(x.v + role);
      if (x.links >= 40)
        add(
          code,
          "leaderOf",
          level,
          x.v + role + "r",
          role === "state"
            ? t(
                `${x.names.en} was head of state of which country?`,
                `${x.names.sk} – na čele ktorej krajiny?`,
              )
            : t(
                `${x.names.en} led the government of which country?`,
                `${x.names.sk} – na čele vlády ktorej krajiny?`,
              ),
          [countryName(c), ...wrongCountries(code, ledWhere.get(x.v))],
          {},
          x.links,
        );
    }
  }

  // ---------- states of the past ----------
  const caps = new Map();
  for (const r of facts.oldStates)
    if (byQid.has(r.country))
      caps.set(
        r.v,
        new Set([...(caps.get(r.v) ?? []), byQid.get(r.country).code]),
      );
  const states = merge(facts.oldStates).filter(
    (r) =>
      r.en &&
      (r.sk ?? r.mul) &&
      !/^Q\d+$/.test(r.en) &&
      !untranslated(r.en, r.sk ?? r.mul) &&
      // no Slovak name, only the local one ("Mbretnija Shqiptare")
      !(!r.sk && r.mul !== r.en),
  );
  for (const s of states) {
    if (caps.get(s.v).size !== 1) continue;
    const code = [...caps.get(s.v)][0];
    const c = byCode.get(code);
    const names = { en: clean(s.en), sk: upperFirst(clean(s.sk ?? s.mul)) };
    // "Kingdom of Hungary": the answer is in the question
    const stem = (x) => norm(x).slice(0, 5);
    const named =
      norm(names.en).includes(stem(countryName(c).en)) ||
      norm(names.sk).includes(stem(c.sk).slice(0, 4));
    const level = levelOf(s.links);
    const begin = yearOf(s.from);
    if (begin !== null && begin > 0 && begin <= NOW && !byHand(names.en))
      add(
        code,
        "oldStateStart",
        level,
        s.v + "f",
        t(
          `${names.en}: in which year was this state founded?`,
          `${names.sk} – v ktorom roku tento štát vznikol?`,
        ),
        years(begin),
        typedYear(begin),
        s.links,
      );
    if (!named)
      add(
        code,
        "oldState",
        level,
        s.v + "r",
        t(
          `${names.en}: in which of today's countries was its capital?`,
          `${names.sk} – hlavné mesto tohto štátu leží dnes v ktorej krajine?`,
        ),
        [countryName(c), ...wrongCountries(code)],
        {},
        s.links,
      );
    const end = yearOf(s.to, true);
    if (end !== null && end > 0 && end <= NOW)
      add(
        code,
        "oldStateEnd",
        level,
        s.v + "y",
        t(
          `${names.en}: in which year did it cease to exist?`,
          `${names.sk} – v ktorom roku tento štát zanikol?`,
        ),
        years(end),
        typedYear(end),
        s.links,
      );
  }

  // ---------- by hand: federations of the past ----------
  const FEDERATIONS = [
    [
      "inYU",
      "Yugoslavia",
      "Juhoslávie",
      "SI HR BA RS ME MK",
      "PL UA RO IT AT HU",
    ],
    [
      "inSU",
      "the Soviet Union",
      "Sovietskeho zväzu",
      "EE LV LT BY UA MD RU",
      "PL RO FI",
    ],
    ["inCS", "Czechoslovakia", "Československa", "CZ SK", "PL UA AT HU"],
    [
      "inAH",
      "Austria-Hungary",
      "Rakúsko-Uhorska",
      "AT HU CZ SK SI HR BA",
      "PL UA RO IT RS",
    ],
  ];
  for (const [kind, en, sk, yes, partly] of FEDERATIONS) {
    const inIt = new Set(yes.split(" "));
    const unclear = new Set(partly.split(" "));
    oneOf(
      kind,
      t(
        `Which of these countries was part of ${en}?`,
        `Ktorá z týchto krajín bola súčasťou ${sk}?`,
      ),
      [...inIt],
      codes.filter((c) => !inIt.has(c) && !unclear.has(c)),
      kind === "inCS" ? 15 : 40,
    );
  }

  // ---------- by hand: dates everyone has heard of ----------
  DATES.forEach(([where, en, sk, year, level = 2], i) => {
    for (const code of where ? where.split(" ") : [null])
      add(
        code,
        "historyYear",
        level,
        norm(en).slice(0, 40),
        t(en, sk),
        years(year),
        { ...typedYear(year), wiki: DATE_ARTICLES[i] },
        level === 1 ? 300 : 80,
      );
  });
}

/** [countries or null (Europe), English, Slovak, year, level] */
const DATES = [
  [
    "DE",
    "In which year did the Berlin Wall fall?",
    "V ktorom roku padol Berlínsky múr?",
    1989,
    1,
  ],
  [
    "DE",
    "In which year was the Berlin Wall built?",
    "V ktorom roku postavili Berlínsky múr?",
    1961,
  ],
  [
    "DE",
    "In which year was Germany reunified?",
    "V ktorom roku sa Nemecko znovu zjednotilo?",
    1990,
  ],
  [
    "DE",
    "In which year was the German Empire founded?",
    "V ktorom roku vzniklo Nemecké cisárstvo?",
    1871,
  ],
  [
    "DE",
    "In which year did Martin Luther publish his 95 theses?",
    "V ktorom roku zverejnil Martin Luther svojich 95 téz?",
    1517,
  ],
  [
    "FR",
    "In which year was the Bastille stormed, starting the French Revolution?",
    "V ktorom roku dobyli Bastilu, čím sa začala Francúzska revolúcia?",
    1789,
    1,
  ],
  [
    "FR",
    "In which year did the Allies land in Normandy (D-Day)?",
    "V ktorom roku sa spojenci vylodili v Normandii (Deň D)?",
    1944,
    1,
  ],
  [
    "FR",
    "In which year was the Treaty of Versailles signed after World War I?",
    "V ktorom roku podpísali Versaillskú mierovú zmluvu po 1. svetovej vojne?",
    1919,
  ],
  [
    "FR",
    "In which year was Napoleon crowned Emperor of the French?",
    "V ktorom roku korunovali Napoleona za cisára Francúzov?",
    1804,
  ],
  [
    "BE",
    "In which year was Napoleon finally defeated at Waterloo?",
    "V ktorom roku bol Napoleon definitívne porazený pri Waterloo?",
    1815,
    1,
  ],
  [
    "BE",
    "In which year did Belgium become independent?",
    "V ktorom roku sa Belgicko stalo nezávislým?",
    1830,
  ],
  [
    "BE",
    "In which year did the Battle of the Bulge begin in the Ardennes?",
    "V ktorom roku sa začala bitka v Ardenách?",
    1944,
  ],
  [
    "GB",
    "In which year was the Magna Carta sealed?",
    "V ktorom roku bola vydaná Magna charta?",
    1215,
  ],
  [
    "GB",
    "In which year did the Great Fire of London happen?",
    "V ktorom roku vypukol veľký požiar Londýna?",
    1666,
  ],
  [
    "GB",
    "In which year did England and Scotland unite into Great Britain?",
    "V ktorom roku sa Anglicko a Škótsko spojili do Veľkej Británie?",
    1707,
  ],
  [
    "GB",
    "In which year did the Normans conquer England at the Battle of Hastings?",
    "V ktorom roku dobyli Normani Anglicko v bitke pri Hastingse?",
    1066,
    1,
  ],
  [
    "GB",
    "In which year did the United Kingdom leave the EU?",
    "V ktorom roku Spojené kráľovstvo vystúpilo z EÚ?",
    2020,
    1,
  ],
  [
    "ES",
    "In which year was the Spanish Armada defeated?",
    "V ktorom roku bola porazená španielska Armada?",
    1588,
  ],
  [
    "ES",
    "In which year did Columbus first reach America, sailing for Spain?",
    "V ktorom roku Kolumbus v službách Španielska prvý raz doplával do Ameriky?",
    1492,
    1,
  ],
  [
    "ES",
    "In which year did the Spanish Civil War begin?",
    "V ktorom roku sa začala španielska občianska vojna?",
    1936,
  ],
  [
    "ES",
    "In which year did the dictator Francisco Franco die?",
    "V ktorom roku zomrel diktátor Francisco Franco?",
    1975,
  ],
  [
    "ES",
    "In which year did the fall of Granada complete the Reconquista?",
    "V ktorom roku sa pádom Granady zavŕšila reconquista?",
    1492,
  ],
  [
    "PT",
    "In which year did the Carnation Revolution take place in Portugal?",
    "V ktorom roku sa v Portugalsku odohrala Karafiátová revolúcia?",
    1974,
  ],
  [
    "PT",
    "In which year did Vasco da Gama reach India by sea?",
    "V ktorom roku doplával Vasco da Gama po mori do Indie?",
    1498,
  ],
  [
    "PT",
    "In which year did a great earthquake destroy Lisbon?",
    "V ktorom roku zničilo Lisabon veľké zemetrasenie?",
    1755,
  ],
  [
    "IT",
    "In which year was the Kingdom of Italy proclaimed?",
    "V ktorom roku bolo vyhlásené Talianske kráľovstvo?",
    1861,
  ],
  [
    "IT",
    "In which year did Mount Vesuvius bury Pompeii?",
    "V ktorom roku zasypal Vezuv Pompeje?",
    79,
  ],
  [
    "IT",
    "In which year was the Treaty of Rome, founding the EEC, signed?",
    "V ktorom roku podpísali Rímske zmluvy, ktoré založili EHS?",
    1957,
  ],
  [
    "IT",
    "In which year did the Western Roman Empire fall?",
    "V ktorom roku zaniklo Západorímske cisárstvo?",
    476,
  ],
  [
    "IT",
    "In which year did Mussolini's March on Rome take place?",
    "V ktorom roku sa uskutočnil Mussoliniho pochod na Rím?",
    1922,
  ],
  [
    "AT",
    "In which year was Vienna saved from the Ottoman siege (Battle of Vienna)?",
    "V ktorom roku bola Viedeň oslobodená od tureckého obliehania (bitka pri Viedni)?",
    1683,
  ],
  [
    "AT",
    "In which year was Austria-Hungary created?",
    "V ktorom roku vzniklo Rakúsko-Uhorsko?",
    1867,
  ],
  [
    "AT",
    "In which year did the Congress of Vienna end?",
    "V ktorom roku sa skončil Viedenský kongres?",
    1815,
  ],
  [
    "BA",
    "In which year was Archduke Franz Ferdinand assassinated in Sarajevo?",
    "V ktorom roku zavraždili v Sarajeve arcivojvodu Františka Ferdinanda?",
    1914,
    1,
  ],
  [
    "BA",
    "In which year was the Dayton Agreement signed, ending the Bosnian War?",
    "V ktorom roku podpísali Daytonskú dohodu, ktorá ukončila vojnu v Bosne?",
    1995,
  ],
  [
    "BA",
    "In which year did Bosnia and Herzegovina declare independence?",
    "V ktorom roku vyhlásila Bosna a Hercegovina nezávislosť?",
    1992,
  ],
  [
    "CZ SK",
    "In which year did the Velvet Revolution begin?",
    "V ktorom roku sa začala Nežná revolúcia?",
    1989,
    1,
  ],
  [
    "CZ SK",
    "In which year did Warsaw Pact troops invade Czechoslovakia?",
    "V ktorom roku vtrhli vojská Varšavskej zmluvy do Československa?",
    1968,
    1,
  ],
  [
    "CZ SK",
    "In which year was Czechoslovakia founded?",
    "V ktorom roku vzniklo Československo?",
    1918,
    1,
  ],
  [
    "CZ SK",
    "In which year did Czechoslovakia split into Czechia and Slovakia?",
    "V ktorom roku sa Československo rozdelilo na Česko a Slovensko?",
    1993,
    1,
  ],
  [
    "SK",
    "In which year did the Slovak National Uprising break out?",
    "V ktorom roku vypuklo Slovenské národné povstanie?",
    1944,
    1,
  ],
  [
    "SK",
    "In which year did Cyril and Methodius arrive in Great Moravia?",
    "V ktorom roku prišli Konštantín (Cyril) a Metod na Veľkú Moravu?",
    863,
  ],
  [
    "SK",
    "In which year did Slovakia adopt the euro?",
    "V ktorom roku zaviedlo Slovensko euro?",
    2009,
    1,
  ],
  [
    "CZ",
    "In which year was Jan Hus burned at the stake?",
    "V ktorom roku upálili Jana Husa?",
    1415,
  ],
  [
    "CZ",
    "In which year did the Battle of White Mountain take place?",
    "V ktorom roku sa odohrala bitka na Bielej hore?",
    1620,
  ],
  [
    "CZ",
    "In which year was Charles University in Prague founded?",
    "V ktorom roku bola založená Karlova univerzita v Prahe?",
    1348,
  ],
  [
    "CZ",
    "In which year did the Battle of Austerlitz take place?",
    "V ktorom roku sa odohrala bitka pri Slavkove?",
    1805,
  ],
  [
    "HU",
    "In which year did the Hungarian Revolution against Soviet rule break out?",
    "V ktorom roku vypuklo maďarské povstanie proti sovietskej nadvláde?",
    1956,
    1,
  ],
  [
    "HU",
    "In which year was the Battle of Mohács?",
    "V ktorom roku sa odohrala bitka pri Moháči?",
    1526,
  ],
  [
    "HU",
    "In which year was the Treaty of Trianon signed?",
    "V ktorom roku podpísali Trianonskú zmluvu?",
    1920,
  ],
  [
    "HU",
    "In which year was Stephen I crowned the first King of Hungary?",
    "V ktorom roku korunovali Štefana I. za prvého uhorského kráľa?",
    1000,
  ],
  [
    "PL",
    "In which year was the Battle of Grunwald?",
    "V ktorom roku sa odohrala bitka pri Grunwalde?",
    1410,
  ],
  [
    "PL",
    "In which year did Germany invade Poland, starting World War II?",
    "V ktorom roku napadlo Nemecko Poľsko a začala sa 2. svetová vojna?",
    1939,
    1,
  ],
  [
    "PL",
    "In which year did Poland regain its independence?",
    "V ktorom roku Poľsko znovu získalo nezávislosť?",
    1918,
  ],
  [
    "PL",
    "In which year was the Solidarity trade union founded?",
    "V ktorom roku vznikol odborový zväz Solidarita?",
    1980,
  ],
  [
    "PL",
    "In which year was the third partition of Poland, which wiped it off the map?",
    "V ktorom roku sa uskutočnilo tretie delenie Poľska, po ktorom zmizlo z mapy?",
    1795,
  ],
  [
    "RU",
    "In which year did the October Revolution take place in Russia?",
    "V ktorom roku sa v Rusku odohrala Októbrová revolúcia?",
    1917,
    1,
  ],
  [
    "RU",
    "In which year did the Soviet Union break up?",
    "V ktorom roku sa rozpadol Sovietsky zväz?",
    1991,
    1,
  ],
  [
    "RU",
    "In which year did Napoleon invade Russia?",
    "V ktorom roku vtrhol Napoleon do Ruska?",
    1812,
  ],
  [
    "RU",
    "In which year was Saint Petersburg founded?",
    "V ktorom roku bol založený Petrohrad?",
    1703,
  ],
  [
    "RU",
    "In which year did Yuri Gagarin fly into space?",
    "V ktorom roku letel Jurij Gagarin do vesmíru?",
    1961,
    1,
  ],
  [
    "UA",
    "In which year did the Chernobyl nuclear disaster happen?",
    "V ktorom roku došlo k jadrovej havárii v Černobyle?",
    1986,
    1,
  ],
  [
    "UA",
    "In which year did Ukraine declare independence from the Soviet Union?",
    "V ktorom roku vyhlásila Ukrajina nezávislosť od Sovietskeho zväzu?",
    1991,
  ],
  [
    "UA",
    "In which year was the Yalta Conference of the Allied leaders held?",
    "V ktorom roku sa konala Jaltská konferencia spojeneckých lídrov?",
    1945,
  ],
  [
    "SE",
    "In which year did Sweden lose the Battle of Poltava?",
    "V ktorom roku prehralo Švédsko bitku pri Poltave?",
    1709,
  ],
  [
    "BY",
    "In which year did Belarus become independent?",
    "V ktorom roku sa Bielorusko stalo nezávislým?",
    1991,
  ],
  [
    "BY",
    "In which year did Germany attack the Soviet Union, invading today's Belarus (Operation Barbarossa)?",
    "V ktorom roku napadlo Nemecko Sovietsky zväz a vtrhlo aj na dnešné Bielorusko (operácia Barbarossa)?",
    1941,
  ],
  [
    "MD",
    "In which year did Moldova declare independence?",
    "V ktorom roku vyhlásilo Moldavsko nezávislosť?",
    1991,
  ],
  [
    "MD",
    "In which year did Bessarabia (today's Moldova) unite with Romania?",
    "V ktorom roku sa Besarábia (dnešné Moldavsko) zjednotila s Rumunskom?",
    1918,
  ],
  [
    "RO",
    "In which year did the Romanian Revolution overthrow Ceaușescu?",
    "V ktorom roku zvrhla rumunská revolúcia Ceaușesca?",
    1989,
    1,
  ],
  [
    "RO",
    "In which year did Moldavia and Wallachia unite, founding modern Romania?",
    "V ktorom roku sa spojili Moldavsko a Valašsko, čím vzniklo moderné Rumunsko?",
    1859,
  ],
  [
    "BG",
    "In which year did Bulgaria declare full independence?",
    "V ktorom roku vyhlásilo Bulharsko úplnú nezávislosť?",
    1908,
  ],
  [
    "BG",
    "In which year was Bulgaria freed from Ottoman rule (Treaty of San Stefano)?",
    "V ktorom roku bolo Bulharsko oslobodené spod osmanskej nadvlády (Sanstefanská mierová zmluva)?",
    1878,
  ],
  [
    "GR",
    "In which year did the Greek War of Independence begin?",
    "V ktorom roku sa začala grécka vojna za nezávislosť?",
    1821,
  ],
  [
    "GR",
    "In which year were the first modern Olympic Games held in Athens?",
    "V ktorom roku sa v Aténach konali prvé novodobé olympijské hry?",
    1896,
    1,
  ],
  [
    "GR",
    "In which year did the Battle of Lepanto take place?",
    "V ktorom roku sa odohrala bitka pri Lepante?",
    1571,
  ],
  [
    "RS",
    "In which year was the Battle of Kosovo, a key event in Serbian history?",
    "V ktorom roku sa odohrala bitka na Kosovom poli, kľúčová udalosť srbských dejín?",
    1389,
  ],
  [
    "RS",
    "In which year did NATO bomb Yugoslavia during the Kosovo War?",
    "V ktorom roku bombardovalo NATO Juhosláviu počas vojny v Kosove?",
    1999,
  ],
  [
    "RS",
    "In which year was the Kingdom of Serbs, Croats and Slovenes (later Yugoslavia) founded?",
    "V ktorom roku vzniklo Kráľovstvo Srbov, Chorvátov a Slovincov (neskoršia Juhoslávia)?",
    1918,
  ],
  [
    "HR",
    "In which year did Croatia declare independence?",
    "V ktorom roku vyhlásilo Chorvátsko nezávislosť?",
    1991,
    1,
  ],
  [
    "SI",
    "In which year did Slovenia declare independence (followed by the Ten-Day War)?",
    "V ktorom roku vyhlásilo Slovinsko nezávislosť (nasledovala desaťdňová vojna)?",
    1991,
    1,
  ],
  [
    "SI",
    "In which year did Slovenia adopt the euro?",
    "V ktorom roku zaviedlo Slovinsko euro?",
    2007,
  ],
  [
    "ME",
    "In which year did Montenegro become independent by referendum?",
    "V ktorom roku sa Čierna Hora stala nezávislou na základe referenda?",
    2006,
    1,
  ],
  [
    "ME",
    "In which year was Montenegro recognised as independent at the Congress of Berlin?",
    "V ktorom roku uznal Berlínsky kongres nezávislosť Čiernej Hory?",
    1878,
  ],
  [
    "MK",
    "In which year did North Macedonia declare independence?",
    "V ktorom roku vyhlásilo Severné Macedónsko nezávislosť?",
    1991,
    1,
  ],
  [
    "MK",
    "In which year did Macedonia change its name to North Macedonia?",
    "V ktorom roku si Macedónsko zmenilo názov na Severné Macedónsko?",
    2019,
    1,
  ],
  [
    "AL",
    "In which year did Albania declare independence from the Ottoman Empire?",
    "V ktorom roku vyhlásilo Albánsko nezávislosť od Osmanskej ríše?",
    1912,
    1,
  ],
  [
    "CY",
    "In which year did Cyprus become independent?",
    "V ktorom roku získal Cyprus nezávislosť?",
    1960,
    1,
  ],
  [
    "CY",
    "In which year was Cyprus divided after the Turkish invasion?",
    "V ktorom roku bol Cyprus rozdelený po tureckej invázii?",
    1974,
  ],
  [
    "MT",
    "In which year did Malta become independent from the United Kingdom?",
    "V ktorom roku získala Malta nezávislosť od Spojeného kráľovstva?",
    1964,
    1,
  ],
  [
    "MT",
    "In which year did the Great Siege of Malta by the Ottomans take place?",
    "V ktorom roku sa odohralo Veľké obliehanie Malty Osmanmi?",
    1565,
  ],
  [
    "MT",
    "In which year did Napoleon capture Malta?",
    "V ktorom roku dobyl Napoleon Maltu?",
    1798,
  ],
  [
    "MT",
    "In which year did Malta become a republic?",
    "V ktorom roku sa Malta stala republikou?",
    1974,
  ],
  [
    "IS",
    "In which year did Iceland become an independent republic?",
    "V ktorom roku sa Island stal nezávislou republikou?",
    1944,
    1,
  ],
  [
    "IS",
    "In which year was the Althing, Iceland's parliament, founded?",
    "V ktorom roku bol založený Althing, islandský parlament?",
    930,
  ],
  [
    "NO",
    "In which year did Norway leave its union with Sweden?",
    "V ktorom roku Nórsko ukončilo úniu so Švédskom?",
    1905,
    1,
  ],
  [
    "NO",
    "In which year was the Norwegian Constitution signed?",
    "V ktorom roku podpísali nórsku ústavu?",
    1814,
  ],
  [
    "NO",
    "In which year did Roald Amundsen reach the South Pole first?",
    "V ktorom roku dosiahol Roald Amundsen ako prvý južný pól?",
    1911,
  ],
  [
    "SE",
    "In which year was the first Nobel Prize awarded?",
    "V ktorom roku udelili prvú Nobelovu cenu?",
    1901,
    1,
  ],
  [
    "SE",
    "In which year did Gustav Vasa become King of Sweden?",
    "V ktorom roku sa Gustáv Vasa stal švédskym kráľom?",
    1523,
  ],
  [
    "FI",
    "In which year did Finland declare independence?",
    "V ktorom roku vyhlásilo Fínsko nezávislosť?",
    1917,
    1,
  ],
  [
    "FI",
    "In which year did the Winter War between Finland and the Soviet Union begin?",
    "V ktorom roku sa začala zimná vojna medzi Fínskom a Sovietskym zväzom?",
    1939,
  ],
  [
    "FI",
    "In which year did Finland become part of the Russian Empire?",
    "V ktorom roku sa Fínsko stalo súčasťou Ruského impéria?",
    1809,
  ],
  [
    "DK",
    "In which year did Germany occupy Denmark?",
    "V ktorom roku obsadilo Nemecko Dánsko?",
    1940,
  ],
  [
    "DK",
    "In which year was the Kalmar Union of Denmark, Norway and Sweden formed?",
    "V ktorom roku vznikla Kalmarská únia Dánska, Nórska a Švédska?",
    1397,
  ],
  [
    "DK",
    "In which year did Denmark lose Norway to Sweden (Treaty of Kiel)?",
    "V ktorom roku stratilo Dánsko Nórsko v prospech Švédska (Kielska zmluva)?",
    1814,
  ],
  [
    "IE",
    "In which year did the Easter Rising take place in Dublin?",
    "V ktorom roku sa v Dubline odohralo Veľkonočné povstanie?",
    1916,
    1,
  ],
  [
    "IE",
    "In which year was the Irish Free State established?",
    "V ktorom roku vznikol Írsky slobodný štát?",
    1922,
  ],
  [
    "IE",
    "In which year did the Great Famine in Ireland begin?",
    "V ktorom roku sa v Írsku začal Veľký hladomor?",
    1845,
  ],
  [
    "IE",
    "In which year was the Good Friday Agreement signed?",
    "V ktorom roku podpísali Veľkopiatkovú dohodu?",
    1998,
  ],
  [
    "NL",
    "In which year was the Maastricht Treaty, creating the EU, signed?",
    "V ktorom roku podpísali Maastrichtskú zmluvu, ktorou vznikla EÚ?",
    1992,
    1,
  ],
  [
    "NL",
    "In which year did the Dutch declare independence from Spain (Act of Abjuration)?",
    "V ktorom roku vyhlásili Holanďania nezávislosť od Španielska (Akt o odprisahaní)?",
    1581,
  ],
  [
    "NL",
    "In which year did Germany invade the Netherlands in World War II?",
    "V ktorom roku vtrhlo Nemecko do Holandska počas 2. svetovej vojny?",
    1940,
  ],
  [
    "LU",
    "In which year was the Schengen Agreement signed in Luxembourg?",
    "V ktorom roku podpísali v Luxembursku Schengenskú dohodu?",
    1985,
    1,
  ],
  [
    "LU",
    "In which year did the Treaty of London make Luxembourg neutral?",
    "V ktorom roku Londýnska zmluva vyhlásila Luxembursko za neutrálne?",
    1867,
  ],
  [
    "LU",
    "In which year did Germany occupy Luxembourg in World War II?",
    "V ktorom roku obsadilo Nemecko Luxembursko počas 2. svetovej vojny?",
    1940,
  ],
  [
    "CH",
    "In which year, by tradition, was the Swiss Confederation founded?",
    "V ktorom roku podľa tradície vzniklo Švajčiarske spríseženstvo?",
    1291,
  ],
  [
    "CH",
    "In which year did Switzerland join the United Nations?",
    "V ktorom roku vstúpilo Švajčiarsko do OSN?",
    2002,
  ],
  [
    "CH",
    "In which year did Swiss women win the right to vote nationally?",
    "V ktorom roku získali Švajčiarky volebné právo na celoštátnej úrovni?",
    1971,
  ],
  [
    "EE",
    "In which year did Estonia first declare independence?",
    "V ktorom roku Estónsko prvý raz vyhlásilo nezávislosť?",
    1918,
    1,
  ],
  [
    "EE LV LT",
    "In which year did the Baltic Way human chain take place?",
    "V ktorom roku sa uskutočnila Baltská cesta – ľudská reťaz cez Pobaltie?",
    1989,
  ],
  [
    "EE",
    "In which year did Estonia regain its independence?",
    "V ktorom roku Estónsko obnovilo nezávislosť?",
    1991,
    1,
  ],
  [
    "LV",
    "In which year did Latvia first declare independence?",
    "V ktorom roku Lotyšsko prvý raz vyhlásilo nezávislosť?",
    1918,
    1,
  ],
  [
    "LV",
    "In which year was Riga founded?",
    "V ktorom roku bola založená Riga?",
    1201,
  ],
  [
    "LT",
    "In which year did Lithuania first declare independence?",
    "V ktorom roku Litva prvý raz vyhlásila nezávislosť?",
    1918,
    1,
  ],
  [
    "LT",
    "In which year did Lithuania declare independence from the Soviet Union, the first republic to do so?",
    "V ktorom roku vyhlásila Litva ako prvá sovietska republika nezávislosť?",
    1990,
  ],
  [
    "LT PL",
    "In which year was the Polish–Lithuanian Commonwealth formed (Union of Lublin)?",
    "V ktorom roku vznikla poľsko-litovská Republika oboch národov (Lublinská únia)?",
    1569,
  ],
  [
    "BA",
    "In which year did Austria-Hungary annex Bosnia and Herzegovina?",
    "V ktorom roku anektovalo Rakúsko-Uhorsko Bosnu a Hercegovinu?",
    1908,
  ],
  [
    "BA",
    "In which year did Sarajevo host the Winter Olympics?",
    "V ktorom roku hostilo Sarajevo zimné olympijské hry?",
    1984,
    1,
  ],
  [
    "BA",
    "In which year did the siege of Sarajevo begin?",
    "V ktorom roku sa začalo obliehanie Sarajeva?",
    1992,
  ],
  [
    "BA",
    "In which year was the Old Bridge in Mostar destroyed in the war?",
    "V ktorom roku bol vo vojne zničený Starý most v Mostare?",
    1993,
  ],
  [
    "BA",
    "In which year was the rebuilt Old Bridge in Mostar reopened?",
    "V ktorom roku znovu otvorili obnovený Starý most v Mostare?",
    2004,
  ],
  [
    "MD",
    "In which year did the Russian Empire annex Bessarabia (today's Moldova)?",
    "V ktorom roku pripojilo Ruské impérium Besarábiu (dnešné Moldavsko)?",
    1812,
  ],
  [
    "MD",
    "In which year was the Transnistria War fought?",
    "V ktorom roku sa viedla vojna v Podnestersku?",
    1992,
  ],
  [
    "BY",
    "In which year were the Belovezha Accords, ending the Soviet Union, signed in Belarus?",
    "V ktorom roku podpísali v Bielorusku Belovežské dohody, ktoré ukončili Sovietsky zväz?",
    1991,
  ],
  [
    "BY",
    "In which year is Minsk first mentioned in the chronicles?",
    "V ktorom roku sa Minsk prvý raz spomína v kronikách?",
    1067,
  ],
  [
    "MK",
    "In which year did an earthquake destroy much of Skopje?",
    "V ktorom roku zničilo zemetrasenie veľkú časť Skopje?",
    1963,
  ],
  [
    "MK",
    "In which year did the Ilinden Uprising against the Ottomans break out?",
    "V ktorom roku vypuklo Ilindenské povstanie proti Osmanom?",
    1903,
  ],
  [
    "LU",
    "In which year did the Congress of Vienna make Luxembourg a Grand Duchy?",
    "V ktorom roku urobil Viedenský kongres z Luxemburska veľkovojvodstvo?",
    1815,
  ],
  [
    "ME",
    "In which year did Montenegro become a kingdom?",
    "V ktorom roku sa Čierna Hora stala kráľovstvom?",
    1910,
  ],
  [
    "SI",
    "In which year was the Battle of Caporetto fought at today's Kobarid?",
    "V ktorom roku sa pri dnešnom Kobaride odohrala bitka pri Caporette?",
    1917,
  ],
  [
    null,
    "In which year did World War I begin?",
    "V ktorom roku sa začala 1. svetová vojna?",
    1914,
    1,
  ],
  [
    null,
    "In which year did World War I end?",
    "V ktorom roku sa skončila 1. svetová vojna?",
    1918,
    1,
  ],
  [
    null,
    "In which year did World War II end in Europe?",
    "V ktorom roku sa v Európe skončila 2. svetová vojna?",
    1945,
    1,
  ],
  [
    null,
    "In which year did Constantinople fall to the Ottomans?",
    "V ktorom roku dobyli Osmani Konštantínopol?",
    1453,
  ],
  [
    null,
    "In which year was Charlemagne crowned emperor?",
    "V ktorom roku korunovali Karola Veľkého za cisára?",
    800,
  ],
  [
    null,
    "In which year did the Thirty Years' War end with the Peace of Westphalia?",
    "V ktorom roku sa Vestfálskym mierom skončila tridsaťročná vojna?",
    1648,
  ],
  [
    null,
    "In which year did revolutions sweep across Europe (the Spring of Nations)?",
    "V ktorom roku sa Európou prehnali revolúcie (Jar národov)?",
    1848,
  ],
  [
    null,
    "In which year was NATO founded?",
    "V ktorom roku vzniklo NATO?",
    1949,
  ],
  [
    null,
    "In which year did euro coins and banknotes come into use?",
    "V ktorom roku sa začali používať eurové mince a bankovky?",
    2002,
    1,
  ],
  [
    null,
    "In which year did ten countries, Slovakia among them, join the EU at once?",
    "V ktorom roku vstúpilo do EÚ naraz desať krajín vrátane Slovenska?",
    2004,
    1,
  ],
  [
    null,
    "In which year did the Black Death reach Europe?",
    "V ktorom roku dorazil do Európy mor – čierna smrť?",
    1347,
  ],
];
