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

// what a typed answer may be: every country and every capital, under all the names people use
const ALIASES = {
  GB: ["UK", "Great Britain", "Britain", "England", "Scotland", "Wales", "Veľká Británia", "Británia", "Anglicko", "Škótsko", "Wales"],
  CZ: ["Czech Republic", "Česká republika", "Czechia"],
  NL: ["Holland", "Nizozemsko", "Netherlands"],
  MK: ["Macedonia", "Macedónsko"],
  BA: ["Bosnia", "Bosna"],
  MD: ["Moldavia"],
  BY: ["Belorussia", "Bielorusko", "Belarus"],
  RU: ["Russian Federation", "Ruská federácia"],
  DE: ["Deutschland"],
  CH: ["Swiss"],
  IE: ["Eire", "Republic of Ireland"],
};
const CAPITAL_ALIASES = { UA: ["Kiev", "Kyjiv"], MD: ["Kishinev", "Chisinau"], BY: ["Minsk"], RU: ["Moskva"], PL: ["Warszawa"], CZ: ["Praha"], RO: ["Bucuresti"], DK: ["København"], PT: ["Lisboa"], IT: ["Roma"], AT: ["Wien"], BE: ["Bruxelles", "Brussel"] };
const capitalNames = {};
for (const r of facts.capital) {
  const c = COUNTRIES.find((x) => x.qid === r.country);
  if (!c) continue;
  capitalNames[c.code] = [...new Set([...(capitalNames[c.code] ?? []), r.en, r.sk, r.mul, ...(CAPITAL_ALIASES[c.code] ?? [])].filter(Boolean))];
}
const countryNames = Object.fromEntries(
  COUNTRIES.map((c) => [c.code, [...new Set([c.en.replace(/^the /, ""), c.sk, ...(ALIASES[c.code] ?? [])])]]),
);
writeJson(DIR + "../../src/games/hranice/data/answers.json", { country: countryNames, capital: capitalNames });
console.log("answers.json written:", Object.keys(capitalNames).length, "capitals");
