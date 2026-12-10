// Step 1: the candidates: the 10 highest-grossing films of every year 1970–2025, from Wikipedia's
// "<year> in film" → data/films.json. `gross` here is that year's chart (US only before 1988); the
// game uses the worldwide total from step 2.
import "./run-here.mjs";
import { cached, writeJson } from "../lib.mjs";
import { chunks, wiki } from "./wiki.mjs";

const FIRST_YEAR = 1970;
const LAST_YEAR = 2025; // the last finished year
const cache = cached("data/wikipedia.json");
const years = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

/** Only the "Highest-grossing films" section is kept; the pages are huge. */
function section(text) {
  const start = text.search(/^==+\s*Highest-grossing films[^=]*==+/im);
  if (start < 0) return null;
  const end = text.slice(start).indexOf("\n|}");
  return end < 0 ? null : text.slice(start, start + end);
}

for (const batch of chunks(years.filter((y) => cache.peek(String(y)) === undefined), 8)) {
  const json = await wiki("en.wikipedia.org", {
    action: "query", prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1",
    titles: batch.map((y) => `${y} in film`).join("|"),
  });
  for (const p of json.query.pages) {
    const text = p.revisions?.[0]?.slots?.main?.content;
    if (text) cache.set(p.title.slice(0, 4), section(text));
  }
}
cache.save();

const clean = (s) =>
  s
    .replace(/<!--.*?-->/gs, "")
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[^>]*>.*?<\/ref>/gs, "");

/** "$1,234", {{nts|prefix=$|1234}}, "$2.1 billion", {{#expr:a+b}} → number */
function money(cell) {
  const sum = cell.match(/#expr:([\d+\s]+)/);
  if (sum) return sum[1].split("+").reduce((a, n) => a + Number(n.trim() || 0), 0);
  const word = cell.match(/([\d.,]+)(?:\s|&nbsp;)*(million|billion)/i);
  if (word) return Math.round(Number(word[1].replace(/,/g, "")) * (/b/i.test(word[2]) ? 1e9 : 1e6));
  const numbers = cell.replace(/\{\{(refn|efn|small|cite)[^{}]*\}\}/gi, "").match(/\d[\d,]{5,}/g);
  return numbers ? Number(numbers[0].replace(/,/g, "")) : null;
}

const films = [];
for (const year of years) {
  const raw = cache.peek(String(year));
  if (!raw) {
    console.warn(`${year}: no table found`);
    continue;
  }
  const text = clean(raw);
  const header = text.match(/^!.*Title[^]*?\n\|-/m)?.[0] ?? "";
  const scope = /worldwide/i.test(header) || /by worldwide gross/i.test(text)
    ? "worldwide"
    : /rental/i.test(header)
      ? "us-rentals"
      : "us";
  let found = 0;
  for (const row of text.split(/\n\|-[^\n]*/)) {
    const link = row.match(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/);
    const rank = Number(row.match(/^\s*[!|](?:[^|\n]*\|)?\s*(\d{1,2})\s*(?:\n|\|\||!!|$)/m)?.[1]);
    if (!link || !rank || rank > 10) continue;
    // the money is in the last cell that has some
    const gross = row.split(/\n\||\|\|/).map(money).filter(Boolean).at(-1);
    if (!gross) {
      console.warn(`${year} #${rank}: no amount in ${JSON.stringify(row.slice(0, 160))}`);
      continue;
    }
    films.push({ year, scope, rank, page: link[1].trim(), title: (link[2] ?? link[1]).replace(/''+/g, "").trim(), gross });
    found++;
  }
  if (found !== 10) console.warn(`${year}: ${found} films (${scope})`);
}
writeJson("data/films.json", films);
const by = {};
for (const f of films) (by[f.scope] ??= new Set()).add(f.year);
console.log(`${films.length} films`, Object.fromEntries(Object.entries(by).map(([k, v]) => [k, [...v].join(" ")])));
