// Hranice, step 1: facts about the countries of Europe from Wikidata, through QLever (a fast public
// Wikidata query service of the University of Freiburg; Wikidata's own service times out here).
// Writes output/facts.json. Raw answers are cached in data/ (rerun: delete the file to refetch).
import fs from "node:fs";
import { readJson, sleep, writeJson } from "../lib.mjs";
import { COUNTRIES } from "./countries.mjs";

const DIR = new URL(".", import.meta.url).pathname;
fs.mkdirSync(DIR + "data", { recursive: true });
fs.mkdirSync(DIR + "output", { recursive: true });

const PREFIXES = `PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX p: <http://www.wikidata.org/prop/>
PREFIX ps: <http://www.wikidata.org/prop/statement/>
PREFIX pq: <http://www.wikidata.org/prop/qualifier/>
PREFIX wikibase: <http://wikiba.se/ontology#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX schema: <http://schema.org/>
`;
const VALUES = `VALUES ?country { ${COUNTRIES.map((c) => "wd:" + c.qid).join(" ")} }`;
/** English, Slovak and the shared name ("mul": the same in every language, like most people's names) */
const LABELS = (v, p = "") => `OPTIONAL { ?${v} rdfs:label ?${p}en . FILTER(LANG(?${p}en) = "en") }
  OPTIONAL { ?${v} rdfs:label ?${p}sk . FILTER(LANG(?${p}sk) = "sk") }
  OPTIONAL { ?${v} rdfs:label ?${p}mul . FILTER(LANG(?${p}mul) = "mul") }`;
/** the names and the number of Wikipedias writing about ?v ("links": how famous) */
const NAMED = (v) => `${LABELS(v)} OPTIONAL { ?${v} wikibase:sitelinks ?links }`;

async function query(name, body) {
  const file = `${DIR}data/${name}.json`;
  const cached = readJson(file, null);
  if (cached) return cached;
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch("https://qlever.dev/api/wikidata", {
      method: "POST",
      headers: {
        "content-type": "application/sparql-query",
        accept: "application/sparql-results+json",
        "user-agent": "encore-pipeline/0.1 (non-commercial quiz game)",
      },
      body: PREFIXES + body,
    });
    if (res.ok) {
      const rows = (await res.json()).results.bindings.map((b) =>
        Object.fromEntries(
          Object.entries(b).map(([k, v]) => [k, v.value.replace("http://www.wikidata.org/entity/", "")]),
        ),
      );
      writeJson(file, rows);
      console.log(`${name}: ${rows.length} rows`);
      await sleep(500);
      return rows;
    }
    console.log(`${name}: ${res.status} ${(await res.text()).slice(0, 300)}`);
    // the service allows 30 s of query time a minute
    await sleep(res.status === 429 ? 30000 : 3000 * (attempt + 1));
  }
  throw new Error("query failed: " + name);
}

/** One property of every country, e.g. its capital. */
const property = (name, prop) =>
  query(name, `SELECT ?country ?v ?en ?sk ?mul ?links WHERE { ${VALUES} ?country wdt:${prop} ?v . ${NAMED("v")} }`);

/**
 * Things of a kind (class, with subclasses) in each country, the most famous first. ?coord: where
 * it is ("Point(lon lat)"), to leave out the overseas parts of France, Norway, …
 */
const things = (name, cls, { minLinks = 10, extra = "", via = "wdt:P17" } = {}) =>
  query(
    name,
    `SELECT ?country ?v ?en ?sk ?mul ?links ?n ?coord WHERE { ${VALUES}
      ?v ${via} ?country . ?v wdt:P31/wdt:P279* wd:${cls} .
      ?v wikibase:sitelinks ?links . FILTER(?links >= ${minLinks}) ${extra}
      OPTIONAL { ?v wdt:P625 ?coord }
      ${LABELS("v")} }`,
  );

const facts = {
  capital: await property("capital", "P36"),
  currency: await property("currency", "P38"),
  language: await property("language", "P37"),
  domain: await property("domain", "P78"),
  phone: await query("phone", `SELECT ?country ?v WHERE { ${VALUES} ?country wdt:P474 ?v }`),
  population: await query("population", `SELECT ?country ?v WHERE { ${VALUES} ?country wdt:P1082 ?v }`),
  area: await query("area", `SELECT ?country ?v WHERE { ${VALUES} ?country wdt:P2046 ?v }`),
  highest: await property("highest", "P610"),
  neighbour: await query("neighbour", `SELECT ?country ?v WHERE { ${VALUES} ?country wdt:P47 ?v }`),
  flag: await query("flag", `SELECT ?country ?v WHERE { ${VALUES} ?country wdt:P41 ?v }`),
  anthem: await property("anthem", "P85"),
  joined: await query(
    "joined",
    `SELECT ?country ?v ?org WHERE { ${VALUES} VALUES ?org { wd:Q458 wd:Q7184 }
      ?country p:P463 ?s . ?s ps:P463 ?org . ?s pq:P580 ?v }`,
  ),
  regions: await query(
    "regions",
    `SELECT ?country ?r ?ren ?rsk ?rmul ?v ?en ?sk ?mul ?links WHERE { ${VALUES} ?country wdt:P150 ?r . ?r wdt:P36 ?v .
      ${LABELS("r", "r")} ${NAMED("v")} }`,
  ),
  people: await query(
    "people",
    `SELECT ?country ?v ?en ?sk ?mul ?links ?born WHERE { ${VALUES}
      ?v wdt:P31 wd:Q5 . ?v wdt:P19 ?place . ?place wdt:P17 ?country .
      ?v wikibase:sitelinks ?links . FILTER(?links >= 40)
      OPTIONAL { ?v wdt:P569 ?born } ${LABELS("v")} }`,
  ),
  // citizenship, and what that state became: keeps out people born where the borders moved (Kant: Königsberg)
  citizens: await query(
    "citizens",
    `SELECT ?country ?v ?cit ?next WHERE { ${VALUES}
      ?v wdt:P31 wd:Q5 . ?v wdt:P19 ?place . ?place wdt:P17 ?country .
      ?v wikibase:sitelinks ?links . FILTER(?links >= 40)
      ?v wdt:P27 ?cit . OPTIONAL { ?cit wdt:P1366|wdt:P156|wdt:P17 ?next } }`,
  ),
  cities: await things("cities", "Q486972", { minLinks: 15, extra: "?v wdt:P1082 ?n . FILTER(?n >= 20000)" }),
  rivers: await things("rivers", "Q4022", { minLinks: 15, extra: "OPTIONAL { ?v wdt:P2043 ?n }" }),
  lakes: await things("lakes", "Q23397", { minLinks: 15 }),
  mountains: await things("mountains", "Q8502", { minLinks: 15, extra: "OPTIONAL { ?v wdt:P2044 ?n }" }),
  islands: await things("islands", "Q23442", { minLinks: 20 }),
  // not towns (Saint-Tropez is a "structure" too)
  landmarks: await things("landmarks", "Q811979", { minLinks: 25, extra: "MINUS { ?v wdt:P31/wdt:P279* wd:Q486972 }" }),
  parks: await things("parks", "Q46169", { minLinks: 15 }),
  companies: await things("companies", "Q4830453", { minLinks: 25 }),
  clubs: await things("clubs", "Q476028", { minLinks: 30 }),
  food: await things("food", "Q2095", { minLinks: 20, via: "wdt:P495" }),

  // ---------- history ----------
  // battles and sieges, where they happened (today's country) and when; the war they belong to
  battles: await query(
    "battles",
    `SELECT ?country ?v ?en ?sk ?mul ?links ?date ?start ?war ?coord WHERE { ${VALUES}
      ?v wdt:P31/wdt:P279* wd:Q178561 . ?v wdt:P17|wdt:P276/wdt:P17 ?country .
      ?v wikibase:sitelinks ?links . FILTER(?links >= 12)
      OPTIONAL { ?v wdt:P585 ?date } OPTIONAL { ?v wdt:P580 ?start } OPTIONAL { ?v wdt:P361 ?war }
      OPTIONAL { ?v wdt:P625 ?coord } ${LABELS("v")} }`,
  ),
  // wars, revolutions, uprisings, coups, treaties: a country and a year
  events: await query(
    "events",
    `SELECT ?country ?v ?type ?en ?sk ?mul ?links ?date ?start ?end WHERE { ${VALUES}
      VALUES ?type { wd:Q198 wd:Q10931 wd:Q124734 wd:Q45382 wd:Q131569 wd:Q625298 }
      ?v wdt:P31/wdt:P279* ?type . ?v wdt:P17|wdt:P276/wdt:P17 ?country .
      ?v wikibase:sitelinks ?links . FILTER(?links >= 15)
      OPTIONAL { ?v wdt:P585 ?date } OPTIONAL { ?v wdt:P580 ?start } OPTIONAL { ?v wdt:P582 ?end }
      ${LABELS("v")} }`,
  ),
  // who held the country's top offices, and when (head of state: P1906, of government: P1313)
  leaders: await query(
    "leaders",
    `SELECT ?country ?role ?office ?v ?en ?sk ?mul ?links ?start ?end WHERE { ${VALUES}
      VALUES (?role ?prop) { ("state" wdt:P1906) ("government" wdt:P1313) }
      ?country ?prop ?office . ?v p:P39 ?s . ?s ps:P39 ?office . ?s pq:P580 ?start .
      OPTIONAL { ?s pq:P582 ?end } ?v wikibase:sitelinks ?links . ${LABELS("v")} }`,
  ),
  // states of the past whose capital lies in one of today's countries
  oldStates: await query(
    "oldStates",
    `SELECT ?country ?v ?en ?sk ?mul ?links ?from ?to ?cap WHERE { ${VALUES}
      ?v wdt:P31/wdt:P279* wd:Q3024240 . ?v wdt:P36 ?cap . ?cap wdt:P17 ?country .
      ?v wikibase:sitelinks ?links . FILTER(?links >= 25)
      OPTIONAL { ?v wdt:P571 ?from } OPTIONAL { ?v wdt:P576 ?to } ${LABELS("v")} }`,
  ),
};
writeJson(DIR + "output/facts.json", facts);
console.log("output/facts.json written");
