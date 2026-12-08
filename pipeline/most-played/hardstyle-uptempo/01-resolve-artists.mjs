// Step 1: find every artist on Deezer and keep only real Hardstyle / Uptempo artists.
//
// The genre check: an artist from the list counts when Deezer's "related artists" of it include
// at least MIN_LINKS artists that are already accepted (starting from the anchors marked "!").
// That keeps out namesakes ("Element" the rapper). Artists not in the list are discovered when
// they are related to DISCOVER_LINKS artists *from the list* (one pass only, so the search can't
// drift into neighbouring genres like French hardtek). artists-exclude.txt removes known strays.
import "./run-here.mjs";
import fs from "node:fs";
import { cached, deezer, norm, writeJson } from "../../lib.mjs";

const MIN_LINKS = 1;
const DISCOVER_LINKS = 3; // a newcomer must be related to this many accepted artists
const MIN_FANS = 500; // for discovered artists
const MIN_FANS_LISTED = 100; // artists from the list are trusted a bit more

const lines = fs.readFileSync("artists-seed.txt", "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const excluded = new Set(
  fs.readFileSync("artists-exclude.txt", "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map(norm),
);
const anchors = new Set(lines.filter((l) => l.startsWith("!")).map((l) => norm(l.slice(1))));
const seedNames = [...new Map(lines.map((l) => l.replace(/^!/, "")).map((n) => [norm(n), n])).values()];

const searchCache = cached("data/deezer-artist-search.json");
const relatedCache = cached("data/deezer-related.json");
const artistCache = cached("data/deezer-artists.json");

const related = (id) => relatedCache.get(String(id), async () => ((await deezer(`/artist/${id}/related?limit=50`))?.data ?? []).map((a) => ({ id: a.id, name: a.name, fans: a.nb_fan })));

// 1) candidates per seed name: Deezer artists with exactly that name
const candidates = new Map(); // norm(name) -> [{id,name,fans}]
for (const name of seedNames) {
  const found = await searchCache.get(name, async () =>
    ((await deezer(`/search/artist?q=${encodeURIComponent(name)}&limit=10`))?.data ?? []).map((a) => ({ id: a.id, name: a.name, fans: a.nb_fan })),
  );
  const exact = found.filter((a) => norm(a.name) === norm(name)).sort((a, b) => b.fans - a.fans).slice(0, 3);
  candidates.set(norm(name), exact);
  for (const c of exact) await related(c.id);
}
searchCache.save();
relatedCache.save();

// 2) accept anchors, then anyone linked to enough accepted artists, until nothing changes
const accepted = new Map(); // id -> {id,name,fans,source}
for (const key of anchors) {
  const best = candidates.get(key)?.[0];
  if (best) accepted.set(best.id, { ...best, source: "anchor" });
  else console.warn("anchor not on Deezer:", key);
}
const links = async (id) => (await related(id)).filter((r) => accepted.has(r.id)).length;

let changed = true;
while (changed) {
  changed = false;
  for (const [key, list] of candidates) {
    if ([...accepted.values()].some((a) => norm(a.name) === key)) continue;
    for (const c of list) {
      if (c.fans >= MIN_FANS_LISTED && (await links(c.id)) >= MIN_LINKS) {
        accepted.set(c.id, { ...c, source: "list" });
        changed = true;
        break;
      }
    }
  }
}

// 3) discovery: artists that several artists from the list point to (one pass)
const counts = new Map();
for (const a of [...accepted.values()]) {
  for (const r of await related(a.id)) {
    if (accepted.has(r.id) || r.fans < MIN_FANS) continue;
    const entry = counts.get(r.id) ?? { ...r, n: 0 };
    entry.n++;
    counts.set(r.id, entry);
  }
}
for (const r of counts.values()) {
  if (r.n >= DISCOVER_LINKS) accepted.set(r.id, { id: r.id, name: r.name, fans: r.fans, source: "discovered" });
}
for (const [id, a] of accepted) if (excluded.has(norm(a.name))) accepted.delete(id);
relatedCache.save();
artistCache.save();

const rejected = seedNames.filter((n) => ![...accepted.values()].some((a) => norm(a.name) === norm(n)));
const out = [...accepted.values()].sort((a, b) => b.fans - a.fans);
writeJson("data/artists.json", out);
fs.writeFileSync(
  "data/artists-report.txt",
  [
    `ACCEPTED ${out.length} (anchor ${out.filter((a) => a.source === "anchor").length}, list ${out.filter((a) => a.source === "list").length}, discovered ${out.filter((a) => a.source === "discovered").length})`,
    ...out.map((a) => `${a.source.padEnd(10)} ${String(a.fans).padStart(8)}  ${a.name}`),
    "",
    `NOT ACCEPTED ${rejected.length} (not on Deezer, too few fans, or related artists aren't hardstyle):`,
    ...rejected,
  ].join("\n"),
);
console.log("accepted", out.length, "| from list", out.length - out.filter((a) => a.source === "discovered").length, "| discovered", out.filter((a) => a.source === "discovered").length, "| not accepted", rejected.length);
