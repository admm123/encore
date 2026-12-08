// Step 2b: remove foreign-language songs and wrongly merged artists from the pool
import "./run-here.mjs";
import fs from "node:fs";
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
// Deezer merged Slovak Kristína with a Spanish "Kristina" -> whitelist her real songs
const KRISTINA = ["Horehronie","V sieti ťa mám","Pri oltári","Stále ťa mať","Navždy","Neber mi ľútosť","Tajná láska",
  "Krásny smútok ti dám","Po víne","Tak si pustím svoj song","Ta ne","Stonka"].map(norm);
const FOREIGN = /ñ|¿|¡|adeste|tannenbaum|kindlein|fideles|halleluja|hallelujah|ave maria|gloria|vánoc|vanoc|vánoč|vanoč|vianoč|stille nacht|andělská|\b(soy|mujeres|brujer|amor|terrores|sacapuntas|puter|taser|princess|paloma|isla bonita|der|die|das|und|ich|dich|nicht|mein|ist|auf|wie|mit|nun|bin|hast|freu|leise|heiland|licht|himmel|einmal|biene|geliebt|zeichen|immer|jahre|llores|qerida|votka|odnijela|szív|csókolom)\b/i;
const pool = JSON.parse(fs.readFileSync("data/pool.json"));
const removed = [];
const out = pool.filter(s => {
  const bad = (s.artist === "Kristína" && !KRISTINA.includes(norm(s.title))) || FOREIGN.test(s.title);
  if (bad) removed.push(`${s.artist} | ${s.title}`);
  return !bad;
});
fs.writeFileSync("data/pool.json", JSON.stringify(out, null, 1));
console.log("removed", removed.length, "\n" + removed.join("\n"));
