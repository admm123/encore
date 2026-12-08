// Step 1: the 100 biggest songs of every year 1970–2026, from Wikipedia's
// "Billboard Year-End Hot 100 singles of <year>" → data/billboard.json
import "./run-here.mjs";
import { cached, sleep, writeJson } from "../../lib.mjs";

const FIRST_YEAR = 1970;
const LAST_YEAR = 2026;
const cache = cached("data/wikipedia.json");

/** [[Page (song)|Title]] → Title, [[Artist]] → Artist, templates and refs removed. */
const plain = (s) =>
  s
    .replace(/<!--.*?-->/gs, "")
    .replace(/<ref[^>]*\/>|<ref[^>]*>.*?<\/ref>/gs, "")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/'''?|"/g, "")
    .replace(/<br\s*\/?>/g, " / ")
    .replace(/\s+/g, " ")
    .trim();

const pages = [];
for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) pages.push(`Billboard Year-End Hot 100 singles of ${year}`);

// fetch all missing pages in batches (Wikipedia allows 50 titles per request and rate-limits
// many small requests); a page's text is cached under its title
const missing = pages.filter((p) => cache.peek(p) === undefined);
for (let i = 0; i < missing.length; i += 40) {
  const batch = missing.slice(i, i + 40);
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query", prop: "revisions", rvprop: "content", rvslots: "main", format: "json", formatversion: "2",
    redirects: "1", titles: batch.join("|"),
  }).toString();
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { "user-agent": "encore-pipeline/0.1 (personal music quiz)" } });
    if (res.ok) {
      const json = await res.json();
      const redirects = Object.fromEntries((json.query.redirects ?? []).map((r) => [r.to, r.from]));
      for (const p of json.query.pages) {
        const title = redirects[p.title] ?? p.title;
        cache.set(title, p.revisions?.[0]?.slots?.main?.content ?? null);
      }
      break;
    }
    if (attempt >= 8) throw new Error(`wikipedia failed: ${res.status}`);
    const wait = Number(res.headers.get("retry-after") ?? 5);
    console.log(`Wikipedia says wait (${res.status}), retrying in ${Math.max(wait, 10 * (attempt + 1))} s`);
    await sleep(Math.max(wait, 10 * (attempt + 1)) * 1000);
  }
}
cache.save();

const songs = [];
for (const [i, page] of pages.entries()) {
  const year = FIRST_YEAR + i;
  const wikitext = cache.peek(page);
  if (!wikitext) {
    console.warn(`${year}: no page`);
    continue;
  }
  // table rows: "|1 || "Title" || Artist" or "| scope="row" | 1 | "Title" || Artist"
  const rows = wikitext.split(/\n\|-[^\n]*\n/).slice(1);
  let count = 0;
  let spanned = null;
  for (const row of rows) {
    const line = row.split("\n|}")[0].replace(/\n/g, " ");
    if (line.startsWith("!")) continue;
    const cells = line
      // newer pages: | scope="row" | 1 | "Title" || Artist  →  |1 || "Title" || Artist
      .replace(/^\|\s*scope="row"\s*\|\s*(\d+)\s*\|(?!\|)/, "|$1 ||")
      .replace(/^\|\s*scope="row"\s*\|/, "|")
      .replace(/^\|/, "")
      .split(/\|\||\n\|/)
      .map((c) => c.trim());
    // a cell can start with attributes: rowspan=2| …, data-sort-value=Young| …
    const attrs = cells.map((c) => c.match(/^\s*((?:[a-z-]+\s*=\s*(?:"[^"]*"|[^|\s]*)\s*)+)\|(?!\|)/i)?.[1] ?? "");
    const text = cells.map((c, i) => (attrs[i] ? c.slice(c.indexOf(attrs[i]) + attrs[i].length + 1) : c));
    const pos = Number(plain(text[0]));
    if (!Number.isInteger(pos) || text.length < 2) continue;
    const title = plain(text[1]);
    // an artist cell with rowspan=N also belongs to the next N-1 rows
    let artist;
    if (text.length >= 3) {
      artist = plain(text[2]);
      const span = Number(attrs[2].match(/rowspan\s*=\s*"?(\d+)/)?.[1] ?? 1);
      spanned = span > 1 ? { artist, left: span - 1 } : null;
    } else if (spanned?.left) {
      artist = spanned.artist;
      spanned.left--;
    }
    if (title && artist) {
      songs.push({ year, pos, title, artist });
      count++;
    }
  }
  if (count < 90) console.warn(`${year}: only ${count} songs parsed`);
}
writeJson("data/billboard.json", songs);
console.log(`${songs.length} chart entries, ${new Set(songs.map((s) => s.year)).size} years`);
