// Step 2: worldwide earnings from the film's Wikipedia infobox, to check TMDB's → data/wikipedia.json
// TMDB links every film to Wikidata, Wikidata to the English Wikipedia page.
import "./run-here.mjs";
import { cached, readJson } from "../lib.mjs";
import { chunks, field, wiki, worldwide } from "../box-office/wiki.mjs";

const films = readJson("data/tmdb.json");
const pages = cached("data/pages.json"); // Wikidata id → Wikipedia page
const gross = cached("data/wikipedia.json"); // Wikipedia page → the "gross" line and the amount read from it

const ids = [...new Set(Object.values(films).map((f) => f.wikidata).filter(Boolean))];
for (const batch of chunks(ids.filter((q) => pages.peek(q) === undefined), 50)) {
  const json = await wiki("www.wikidata.org", { action: "wbgetentities", ids: batch.join("|"), props: "sitelinks", sitefilter: "enwiki" });
  for (const q of batch) pages.set(q, json.entities?.[q]?.sitelinks?.enwiki?.title ?? null);
}
pages.save();
const titles = [...new Set(ids.map((q) => pages.peek(q)).filter(Boolean))];
console.log(`${titles.length} of ${Object.keys(films).length} films have a Wikipedia page`);

for (const batch of chunks(titles.filter((t) => gross.peek(t) === undefined), 50)) {
  const { query } = await wiki("en.wikipedia.org", {
    action: "query", prop: "revisions", rvprop: "content", rvsection: "0", rvslots: "main", redirects: "1", titles: batch.join("|"),
  });
  const redirects = new Map((query.redirects ?? []).map((r) => [r.from, r.to]));
  for (const t of batch) {
    const page = query.pages.find((p) => p.title === (redirects.get(t) ?? t));
    const line = field(page?.revisions?.[0]?.slots?.main?.content ?? "", "gross").slice(0, 600);
    gross.set(t, { line, amount: worldwide(line) });
  }
}
gross.save();
console.log(`${titles.filter((t) => gross.peek(t).amount).length} with worldwide earnings on Wikipedia`);
