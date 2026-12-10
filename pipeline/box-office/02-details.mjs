// Step 2: director, stars, worldwide revenue and TMDB id of every film → data/details.json
// People come from the infobox of the film's Wikipedia page (billing order, like on the poster);
// Wikidata has the ids and fills gaps (its actors are in no particular order).
import "./run-here.mjs";
import { cached, readJson, writeJson } from "../lib.mjs";
import { chunks, wiki } from "./wiki.mjs";

const films = readJson("data/films.json");
const pages = [...new Set(films.map((f) => f.page))];
const qids = cached("data/qids.json"); // Wikipedia page → Wikidata id
const items = cached("data/items.json"); // Wikidata id → what we need of the film
const names = cached("data/names.json"); // Wikidata id of a person → name

for (const batch of chunks(pages.filter((p) => qids.peek(p) === undefined), 40)) {
  const { query } = await wiki("en.wikipedia.org", {
    action: "query", prop: "pageprops", ppprop: "wikibase_item", redirects: "1", titles: batch.join("|"),
  });
  // a title can be normalized and then redirected: follow both
  const step = (list) => new Map((list ?? []).map((r) => [r.from, r.to]));
  const normalized = step(query.normalized);
  const redirects = step(query.redirects);
  const byTitle = new Map(query.pages.map((p) => [p.title, p.pageprops?.wikibase_item ?? null]));
  for (const p of batch) {
    const n = normalized.get(p) ?? p;
    qids.set(p, byTitle.get(redirects.get(n) ?? n) ?? null);
  }
}
qids.save();

const ids = [...new Set(pages.map((p) => qids.peek(p)).filter(Boolean))];
const values = (claims, prop) =>
  (claims[prop] ?? []).filter((c) => c.rank !== "deprecated").map((c) => c.mainsnak.datavalue?.value).filter(Boolean);
for (const batch of chunks(ids.filter((q) => items.peek(q) === undefined), 40)) {
  const json = await wiki("www.wikidata.org", { action: "wbgetentities", ids: batch.join("|"), props: "claims" });
  for (const [id, e] of Object.entries(json.entities))
    items.set(id, {
      isFilm: values(e.claims, "P31").map((v) => v.id),
      directors: values(e.claims, "P57").map((v) => v.id),
      cast: values(e.claims, "P161").map((v) => v.id).slice(0, 4),
      voices: values(e.claims, "P725").map((v) => v.id).slice(0, 4),
      tmdb: Number(values(e.claims, "P4947")[0]) || null,
    });
}
items.save();

const people = [...new Set(ids.flatMap((q) => { const i = items.peek(q); return [...i.directors, ...i.cast, ...i.voices]; }))];
for (const batch of chunks(people.filter((q) => names.peek(q) === undefined), 50)) {
  const json = await wiki("www.wikidata.org", {
    action: "wbgetentities", ids: batch.join("|"), props: "labels", languages: "en|mul", languagefallback: "1",
  });
  for (const [id, e] of Object.entries(json.entities)) names.set(id, (e.labels?.en ?? e.labels?.mul)?.value ?? null);
}
names.save();

// the infobox of every film page: only its director, starring and gross lines are kept
const infoboxes = cached("data/infoboxes.json");
const field = (text, name) =>
  text.match(new RegExp(`\\n\\s*\\|\\s*${name}\\s*=([^]*?)(?=\\n\\s*\\|\\s*[a-z_ ]+=|\\n\\}\\})`, "i"))?.[1].trim() ?? "";
for (const batch of chunks(pages.filter((p) => infoboxes.peek(p) === undefined), 20)) {
  const { query } = await wiki("en.wikipedia.org", {
    action: "query", prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1", titles: batch.join("|"),
  });
  const step = (list) => new Map((list ?? []).map((r) => [r.from, r.to]));
  const [normalized, redirects] = [step(query.normalized), step(query.redirects)];
  for (const p of batch) {
    const n = normalized.get(p) ?? p;
    const text = query.pages.find((x) => x.title === (redirects.get(n) ?? n))?.revisions?.[0]?.slots?.main?.content;
    if (text) infoboxes.set(p, { director: field(text, "director"), starring: field(text, "starring"), gross: field(text, "gross") });
  }
}
infoboxes.save();

/** A wiki list ({{Plainlist|* [[A]] …}}, {{ubl|A|B}}, A<br>B) → names. */
function peopleOf(wikitext) {
  let text = wikitext
    .replace(/<!--.*?-->/gs, "")
    .replace(/<ref[^>]*\/>|<ref[^>]*>.*?<\/ref>/gs, "")
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1");
  // templates from the inside out: lists and "nowrap" give their content, all others (notes) go
  for (let before = ""; before !== text; ) {
    before = text;
    text = text.replace(/\{\{([^{}|]*)\|?([^{}]*)\}\}/g, (_, name, content) =>
      /list|^ubl|unbulleted/i.test(name.trim()) ? `\n${content.replace(/\|/g, "\n")}\n`
      : /nowrap|nobr|not a typo|^ill$|^interlanguage/i.test(name.trim()) ? content.split("|")[0]
      : "");
  }
  return text
    .split(/\*|<br\s*\/?>|\n|\|/i)
    .map((x) => x.replace(/<[^>]+>|''+|&nbsp;/g, " ").replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim())
    .filter((x) => x && !/[:={}]|sequences$|^\d/i.test(x));
}

/** "$1.129 billion", "$471.2 million", "$225,000,000", "$2.264–2.3 billion" → dollars (the highest amount given) */
function worldwide(wikitext) {
  const text = wikitext
    .replace(/<!--.*?-->/gs, "")
    .replace(/<ref[^>]*\/>|<ref[^>]*>.*?<\/ref>/gs, "")
    .replace(/&nbsp;|\{\{(?:nbsp|nbs|spaces)\}\}/gi, " ")
    .replace(/\{\{efn.*$/is, "") // a footnote often repeats the amounts of single releases
    .replace(/\{\{(?:nowrap|nobr|US\$|USD|\$)\|([^{}]*)\}\}/gi, "$$$1");
  // the last field of the box runs on into the article: stop at the end of the box
  const end = text.replace(/\{\{[^{}]*\}\}/g, (m) => " ".repeat(m.length)).search(/\}\}|\n\s*\n/);
  const amounts = [];
  for (const [, from, to, unit] of (end < 0 ? text : text.slice(0, end)).matchAll(/\$\s*([\d.,]+)(?:\s*[–-]\s*\$?([\d.,]+))?(?:\s*(million|billion))?/gi)) {
    const factor = /b/i.test(unit ?? "") ? 1e9 : unit ? 1e6 : 1;
    for (const n of [from, to]) if (n) amounts.push(Math.round(Number(n.replace(/,/g, "").replace(/\.$/, "")) * factor));
  }
  const max = Math.max(0, ...amounts);
  return max > 1e6 ? max : null;
}

const details = {};
for (const page of pages) {
  const q = qids.peek(page);
  const i = q && items.peek(q);
  if (!i) {
    console.warn(`no Wikidata item: ${page}`);
    continue;
  }
  const label = (list) => list.map((p) => names.peek(p)).filter(Boolean);
  const box = infoboxes.peek(page) ?? { director: "", starring: "", gross: "" };
  const cast = peopleOf(box.starring).slice(0, 3);
  const directors = peopleOf(box.director).slice(0, 3);
  if (!cast.length) cast.push(...label(i.cast.length ? i.cast : i.voices).slice(0, 3));
  if (!directors.length) directors.push(...label(i.directors).slice(0, 3));
  details[page] = { id: Number(q.slice(1)), directors, cast, tmdb: i.tmdb, worldwide: worldwide(box.gross) };
  if (!directors.length || !i.tmdb || !cast.length) console.warn(`incomplete: ${page}`, JSON.stringify(details[page]));
}
writeJson("data/details.json", details);
console.log(`${Object.keys(details).length} of ${pages.length} films with details`);
