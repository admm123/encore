// Hranice, step 4: what the game needs. The questions (without the fields only the report uses)
// and the flags as small pictures (Wikimedia Commons; flags are public domain).
// Writes src/games/hranice/data/questions.json and public/images/flags/<code>.webp.
import fs from "node:fs";
import sharp from "sharp";
import { readJson, sleep, writeJson } from "../lib.mjs";
import { COUNTRIES } from "./countries.mjs";

const DIR = new URL(".", import.meta.url).pathname;
const questions = readJson(DIR + "output/questions.json").map(({ item, ...q }) => ({ ...q, item }));
writeJson(DIR + "../../src/games/hranice/data/questions.json", questions);
console.log(`${questions.length} questions written`);

const FLAGS = DIR + "../../public/images/flags/";
fs.mkdirSync(FLAGS, { recursive: true });
fs.mkdirSync(DIR + "data/flags", { recursive: true });
const facts = readJson(DIR + "output/facts.json");
for (const c of COUNTRIES) {
  const out = `${FLAGS}${c.code.toLowerCase()}.webp`;
  if (fs.existsSync(out)) continue;
  const url = facts.flag.find((r) => r.country === c.qid).v.replace("http://", "https://");
  const raw = `${DIR}data/flags/${c.code}.svg`;
  if (!fs.existsSync(raw)) {
    let res;
    for (let attempt = 0; attempt < 6; attempt++) {
      res = await fetch(url, { headers: { "user-agent": "encore-pipeline/0.1 (non-commercial quiz game)" } });
      if (res.status !== 429) break;
      await sleep(15000 * (attempt + 1)); // Wikimedia asks to slow down
    }
    if (!res.ok) throw new Error(`${c.code}: ${res.status}`);
    fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
    await sleep(3000);
  }
  // 120 px high, every flag in its own proportions
  await sharp(raw, { density: 300 }).resize({ height: 120 }).webp({ quality: 85 }).toFile(out);
}
console.log("flags:", fs.readdirSync(FLAGS).length);
