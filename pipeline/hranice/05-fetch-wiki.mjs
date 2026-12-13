// Hranice, step 5a: the opening paragraphs of the Wikipedia articles the questions are about, in
// English and Slovak (the context shown before a question comes from them; step 5b).
// Which article: Wikidata's links (through QLever), and by title for the hand-written dates.
// Cached in data/wiki-*.json: a rerun only fetches what is missing.
import { readJson, sleep, writeJson } from "../lib.mjs";
import { COUNTRIES } from "./countries.mjs";
import { DATE_ARTICLES } from "./date-articles.mjs";

const DIR = new URL(".", import.meta.url).pathname;
const UA = "encore-pipeline/0.1 (non-commercial quiz game)";
const questions = readJson(DIR + "output/questions.json");

// ---------- which articles: Wikidata item → title in each language ----------
const qids = new Set(COUNTRIES.map((c) => c.qid));
for (const q of questions)
  for (const m of q.item.matchAll(/Q\d+/g)) qids.add(m[0]);
const linksFile = DIR + "data/wiki-links.json";
const links = readJson(linksFile, {});
const missing = [...qids].filter((q) => !(q in links));
for (let i = 0; i < missing.length; i += 400) {
  const batch = missing.slice(i, i + 400);
  const body = `PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX schema: <http://schema.org/>
SELECT ?item ?lang ?title WHERE {
  VALUES ?item { ${batch.map((q) => "wd:" + q).join(" ")} }
  VALUES (?site ?lang) { (<https://en.wikipedia.org/> "en") (<https://sk.wikipedia.org/> "sk") }
  ?a schema:about ?item ; schema:isPartOf ?site ; schema:name ?title . }`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch("https://qlever.dev/api/wikidata", {
      method: "POST",
      headers: {
        "content-type": "application/sparql-query",
        accept: "application/sparql-results+json",
        "user-agent": UA,
      },
      body,
    });
    if (res.ok) {
      for (const q of batch) links[q] ??= {};
      for (const b of (await res.json()).results.bindings)
        links[b.item.value.replace("http://www.wikidata.org/entity/", "")][
          b.lang.value
        ] = b.title.value;
      break;
    }
    if (attempt > 4) throw new Error(`QLever ${res.status}`);
    await sleep(res.status === 429 ? 30000 : 3000);
  }
  writeJson(linksFile, links);
  console.log(`links: ${Math.min(i + 400, missing.length)}/${missing.length}`);
  await sleep(500);
}

// ---------- the opening paragraphs ----------
async function api(lang, params) {
  const url =
    `https://${lang}.wikipedia.org/w/api.php?` +
    new URLSearchParams({ format: "json", formatversion: "2", ...params });
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { "user-agent": UA } }).catch(
      () => null,
    );
    if (res?.ok) return res.json();
    if (!res) {
      if (attempt > 8) throw new Error(`${lang}: no connection`);
      await sleep(10000);
      continue;
    }
    if (attempt > 5) throw new Error(`${lang} ${res.status}`);
    await sleep(res.status === 429 ? 20000 * (attempt + 1) : 3000);
  }
}
/** title → intro text (and the Slovak title, when asked for) */
async function intros(lang, titles, file, { sk = false } = {}) {
  const store = readJson(file, {});
  const todo = [...new Set(titles)].filter((t) => !(t in store));
  for (let i = 0; i < todo.length; i += 20) {
    const batch = todo.slice(i, i + 20);
    const data = await api(lang, {
      action: "query",
      prop: sk ? "extracts|langlinks" : "extracts",
      exintro: "1",
      explaintext: "1",
      exlimit: "20",
      redirects: "1",
      ...(sk ? { lllang: "sk", lllimit: "500" } : {}),
      titles: batch.join("|"),
    });
    // the title asked for → the page's title (normalized, redirected)
    const to = new Map(batch.map((t) => [t, t]));
    for (const n of data.query?.normalized ?? [])
      for (const [k, v] of to) if (v === n.from) to.set(k, n.to);
    for (const r of data.query?.redirects ?? [])
      for (const [k, v] of to) if (v === r.from) to.set(k, r.to);
    const pages = new Map((data.query?.pages ?? []).map((p) => [p.title, p]));
    for (const t of batch) {
      const p = pages.get(to.get(t));
      store[t] = {
        text: p?.extract ?? "",
        ...(sk ? { sk: p?.langlinks?.[0]?.title ?? null } : {}),
      };
    }
    writeJson(file, store);
    console.log(
      `${file.split("/").pop()}: ${Math.min(i + 20, todo.length)}/${todo.length}`,
    );
    await sleep(400);
  }
  return store;
}

const en = Object.values(links)
  .map((l) => l.en)
  .filter(Boolean);
const sk = Object.values(links)
  .map((l) => l.sk)
  .filter(Boolean);
const dates = await intros(
  "en",
  DATE_ARTICLES,
  DIR + "data/wiki-dates-en.json",
  { sk: true },
);
await intros("en", en, DIR + "data/wiki-en.json");
await intros(
  "sk",
  [
    ...sk,
    ...Object.values(dates)
      .map((d) => d.sk)
      .filter(Boolean),
  ],
  DIR + "data/wiki-sk.json",
);
console.log("done");
