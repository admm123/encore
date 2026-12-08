// Shared helpers for the data pipelines (Deezer with rate limiting, JSON caches).
import fs from "node:fs";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
export const readJson = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : fallback);
export const writeJson = (f, data) => fs.writeFileSync(f, JSON.stringify(data, null, 1));

// Deezer allows 50 requests per 5 seconds: stay under it, retry on "quota" errors.
let last = 0;
export async function deezer(path) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const wait = last + 120 - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    try {
      const res = await fetch(`https://api.deezer.com${path}`);
      const json = await res.json();
      if (!json.error) return json;
      if (json.error.code === 800) return null; // no data
      await sleep(1500 * (attempt + 1));
    } catch {
      await sleep(1500 * (attempt + 1));
    }
  }
  throw new Error("deezer failed: " + path);
}

/** A small JSON file cache so reruns don't refetch. */
export function cached(file) {
  const data = readJson(file, {});
  let dirty = 0;
  return {
    async get(key, fetcher) {
      if (key in data) return data[key];
      data[key] = await fetcher();
      if (++dirty % 25 === 0) writeJson(file, data);
      return data[key];
    },
    /** the cached value without fetching (undefined when not cached) */
    peek: (key) => data[key],
    set(key, value) {
      data[key] = value;
      if (++dirty % 25 === 0) writeJson(file, data);
    },
    save: () => writeJson(file, data),
  };
}
