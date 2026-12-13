// Hranice, step 3: the map. Countries from Natural Earth (public domain, 1:50m), projected onto a
// flat map of Europe, simplified, cut to the view. Kosovo and Northern Cyprus are drawn as part of
// Serbia and Cyprus, Crimea as part of Ukraine (Natural Earth draws today's control: Russia).
// Neighbours: Wikidata's land borders + SEA links. Writes src/games/hranice/data/map.json.
import fs from "node:fs";
import { readJson, writeJson } from "../lib.mjs";
import { COUNTRIES, LAND, SEA } from "./countries.mjs";

const DIR = new URL(".", import.meta.url).pathname;
const OUT = DIR + "../../src/games/hranice/data/map.json";
const SOURCE = DIR + "data/ne50.geojson";
if (!fs.existsSync(SOURCE)) {
  const res = await fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson");
  fs.writeFileSync(SOURCE, Buffer.from(await res.arrayBuffer()));
}
const world = readJson(SOURCE);
const codes = new Set(COUNTRIES.map((c) => c.code));
const MERGE = { XK: "RS", CYN: "CY", AX: "FI" };

// Lambert azimuthal equal-area, centred on Europe
const LON0 = 15, LAT0 = 52, RAD = Math.PI / 180;
function project([lon, lat]) {
  const l = (lon - LON0) * RAD, p = lat * RAD, p0 = LAT0 * RAD;
  const k = Math.sqrt(2 / (1 + Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)));
  return [k * Math.cos(p) * Math.sin(l), -k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))];
}
// the view: from Iceland to Moscow's east, from the North Cape to Cyprus
const corners = [[-25, 66.5], [-10, 36], [-24, 63], [31, 71.3], [36, 34.5], [48, 56], [44, 42], [14, 35.5], [-10, 52]].map(project);
const PAD = 0.03;
const minX = Math.min(...corners.map((p) => p[0])) - PAD, maxX = Math.max(...corners.map((p) => p[0])) + PAD;
const minY = Math.min(...corners.map((p) => p[1])) - PAD, maxY = Math.max(...corners.map((p) => p[1])) + PAD;
const W = 1000, scale = W / (maxX - minX), H = Math.round((maxY - minY) * scale);
const toView = (pt) => { const [x, y] = project(pt); return [(x - minX) * scale, (y - minY) * scale]; };

/** cut a ring to the view (with a margin), Sutherland–Hodgman */
function clip(ring) {
  const M = 30;
  const edges = [[(p) => p[0] >= -M, (a, b) => cross(a, b, 0, -M)], [(p) => p[0] <= W + M, (a, b) => cross(a, b, 0, W + M)], [(p) => p[1] >= -M, (a, b) => cross(a, b, 1, -M)], [(p) => p[1] <= H + M, (a, b) => cross(a, b, 1, H + M)]];
  function cross(a, b, axis, v) { const t = (v - a[axis]) / (b[axis] - a[axis]); return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; }
  let out = ring;
  for (const [inside, at] of edges) {
    const input = out; out = [];
    for (let i = 0; i < input.length; i++) {
      const a = input[(i + input.length - 1) % input.length], b = input[i];
      if (inside(b)) { if (!inside(a)) out.push(at(a, b)); out.push(b); } else if (inside(a)) out.push(at(a, b));
    }
    if (!out.length) return [];
  }
  return out;
}
/** Douglas–Peucker for a closed ring: the two halves separately (its ends are the same point) */
function simplify(ring, tolerance) {
  const mid = Math.floor(ring.length / 2);
  return [...line(ring.slice(0, mid + 1), tolerance).slice(0, -1), ...line(ring.slice(mid), tolerance)];
}
function line(points, tolerance) {
  if (points.length < 4) return points;
  const keep = new Uint8Array(points.length); keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop(); const [ax, ay] = points[s], [bx, by] = points[e];
    let best = 0, at = -1; const len = Math.hypot(bx - ax, by - ay) || 1;
    for (let i = s + 1; i < e; i++) { const d = Math.abs((bx - ax) * (ay - points[i][1]) - (ax - points[i][0]) * (by - ay)) / len; if (d > best) { best = d; at = i; } }
    if (best > tolerance) { keep[at] = 1; stack.push([s, at], [at, e]); }
  }
  return points.filter((_, i) => keep[i]);
}
/** cut a ring to a box in degrees first: Russia reaches the Pacific, which the map can't show */
function clipGeo(ring, [lonMin, lonMax, latMin, latMax] = [-40, 75, 24, 86]) {
  const cross = (a, b, axis, v) => { const t = (v - a[axis]) / (b[axis] - a[axis]); return axis === 0 ? [v, a[1] + t * (b[1] - a[1])] : [a[0] + t * (b[0] - a[0]), v]; };
  const edges = [[(p) => p[0] >= lonMin, (a, b) => cross(a, b, 0, lonMin)], [(p) => p[0] <= lonMax, (a, b) => cross(a, b, 0, lonMax)], [(p) => p[1] >= latMin, (a, b) => cross(a, b, 1, latMin)], [(p) => p[1] <= latMax, (a, b) => cross(a, b, 1, latMax)]];
  let out = ring;
  for (const [inside, at] of edges) {
    const input = out; out = [];
    for (let i = 0; i < input.length; i++) {
      const a = input[(i + input.length - 1) % input.length], b = input[i];
      if (inside(b)) { if (!inside(a)) out.push(at(a, b)); out.push(b); } else if (inside(a)) out.push(at(a, b));
    }
    if (!out.length) return [];
  }
  return out.length ? [...out, out[0]] : [];
}
const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const inCrimea = (ring) => ring.every(([lon, lat]) => lon > 32.3 && lon < 36.8 && lat > 44.2 && lat < 46.3);

const shapes = new Map(); // code → rings in view units; "land" → everything else
for (const f of world.features) {
  const p = f.properties;
  let code = p.ISO_A2_EH !== "-99" ? p.ISO_A2_EH : p.ADM0_A3;
  code = MERGE[code] ?? code;
  const g = f.geometry;
  for (const poly of g.type === "MultiPolygon" ? g.coordinates : [g.coordinates]) {
    const owner = code === "RU" && inCrimea(poly[0]) ? "UA" : codes.has(code) ? code : "land";
    for (const ring of poly.slice(0, 1)) {
      const inBox = clipGeo(ring);
      if (inBox.length < 4) continue;
      const shape = simplify(clip(inBox.map(toView)), 0.45);
      if (shape.length < 3 || area(shape) < 0.4) continue;
      shapes.set(owner, [...(shapes.get(owner) ?? []), shape]);
    }
  }
}
const path = (rings) => rings.map((r) => "M" + r.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L") + "Z").join("");

// where the name goes: Natural Earth's label point, or ours where it is far off
const LABELS = { RU: [40, 56.5], NO: [9, 61.5], SE: [15.5, 62.5], FI: [26, 63], GB: [-1.8, 53], HR: [15.6, 45.4], GR: [22, 39.6], IT: [12.5, 42.8] };
const neighbours = new Map(COUNTRIES.map((c) => [c.code, new Set()]));
const facts = readJson(DIR + "output/facts.json");
const byQid = new Map(COUNTRIES.map((c) => [c.qid, c.code]));
for (const r of facts.neighbour) { const a = byQid.get(r.country), b = byQid.get(r.v); if (a && b) neighbours.get(a).add(b), neighbours.get(b).add(a); }
for (const [a, b] of [...SEA, ...LAND]) neighbours.get(a).add(b), neighbours.get(b).add(a);

const territories = COUNTRIES.map((c) => {
  const rings = shapes.get(c.code);
  if (!rings) throw new Error("no shape for " + c.code);
  const f = world.features.find((f) => (f.properties.ISO_A2_EH === c.code));
  const label = toView(LABELS[c.code] ?? [f.properties.LABEL_X, f.properties.LABEL_Y]).map((v) => Math.round(v));
  const size = rings.reduce((s, r) => s + area(r), 0);
  const name = { en: c.en.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase()), sk: c.sk };
  return { code: c.code, name, d: path(rings), label, ...(size < 60 ? { small: true } : {}), neighbours: [...neighbours.get(c.code)].sort() };
});
fs.mkdirSync(DIR + "../../src/games/hranice/data", { recursive: true });
writeJson(OUT, { width: W, height: H, land: path(shapes.get("land") ?? []), territories });
console.log(`map ${W}×${H}: ${territories.length} territories, ${(fs.statSync(OUT).size / 1024).toFixed(0)} kB; small: ${territories.filter((t) => t.small).map((t) => t.code).join(" ")}`);
console.log("no neighbours:", territories.filter((t) => !t.neighbours.length).map((t) => t.code).join(" ") || "none");
