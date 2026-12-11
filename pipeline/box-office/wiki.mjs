// Wikipedia / Wikidata requests: one at a time, waiting when the servers ask for it.
import { sleep } from "../lib.mjs";

export async function wiki(host, params) {
  const url = new URL(`https://${host}/w/api.php`);
  url.search = new URLSearchParams({ format: "json", formatversion: "2", ...params }).toString();
  for (let attempt = 0; attempt < 8; attempt++) {
    const res = await fetch(url, { headers: { "user-agent": "encore-pipeline/0.1 (personal movie quiz)" } });
    if (res.ok) {
      await sleep(700);
      return res.json();
    }
    const wait = Math.max(Number(res.headers.get("retry-after") ?? 5), 8 * (attempt + 1));
    console.log(`${host} says wait (${res.status}), retrying in ${wait} s`);
    await sleep(wait * 1000);
  }
  throw new Error(`${host} keeps failing`);
}

export const chunks = (list, size) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

/** One line of an infobox, e.g. field(text, "gross"). */
export const field = (text, name) =>
  text.match(new RegExp(`\\n\\s*\\|\\s*${name}\\s*=([^]*?)(?=\\n\\s*\\|\\s*[a-z_ ]+=|\\n\\}\\})`, "i"))?.[1].trim() ?? "";

/** "$1.129 billion", "$471.2 million", "$225,000,000", "$2.264–2.3 billion" → dollars (the highest amount given) */
export function worldwide(wikitext) {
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
