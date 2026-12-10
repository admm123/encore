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
