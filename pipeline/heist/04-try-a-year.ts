// Step 4: plays the question machine for a year and checks every day. Prints a report and a sample week.
//   npx tsx pipeline/heist/04-try-a-year.ts [days] [sample days]
import "./run-here.mjs";
import { readJson } from "../lib.mjs";
import { questionText, type Question } from "../../src/games/heist/lib/catalog";
import {
  allQuestions,
  buildDay,
  fits,
  MEMORY_DAYS,
  pickByFame,
  WELL_KNOWN,
  type HeistFilm,
} from "../../src/games/heist/lib/daily";

type Film = Omit<HeistFilm, "revenue"> & {
  title: string;
  year: number;
  revenue: number | null;
};
const films = (readJson("output/films.json") as Film[]).filter(
  (f): f is Film & { revenue: number } => f.revenue !== null,
);
const [days, sample] = [
  Number(process.argv[2] ?? 365),
  Number(process.argv[3] ?? 7),
];
const million = (n: number) => `$${Math.round(n / 1e6).toLocaleString("en")}M`;

const candidates = allQuestions(films, readJson("output/people.json"));
const slots = [
  "star",
  "genre + time",
  "topic",
  "director, two genres, studio, length, language",
  "title",
];
console.log(
  `${candidates.length} possible questions:`,
  slots
    .map((s, i) => `${s} ${candidates.filter((c) => c.slot === i).length}`)
    .join(", "),
);

const past: Question[][] = [];
const seen = new Map<string, number>(); // question → the day it was last asked
const vaults: number[] = [];
const asked: string[] = [];
let [repeated, tooSoon, caught, best] = [0, 0, 0, 0];
for (let day = 1; day <= days; day++) {
  const { questions, vault } = buildDay(candidates, past);
  for (const q of questions) {
    const text = questionText(q, "en");
    if (seen.has(text)) repeated++;
    if (day - (seen.get(text) ?? -Infinity) <= MEMORY_DAYS) tooSoon++;
    seen.set(text, day);
  }
  vaults.push(vault);
  const answers = questions.map((q) =>
    films.filter((f) => f.ratings >= WELL_KNOWN && fits(f, q)),
  );
  // someone who names the first film that comes to mind, and someone who picks the best of three they know
  for (let i = 0; i < 100; i++) {
    const sum = answers.reduce(
      (s, a) => s + pickByFame(a, Math.random).revenue,
      0,
    );
    if (sum > vault) caught++;
    let total = 0;
    answers.forEach((a, n) => {
      const left = (vault - total) / (answers.length - n);
      const options = [1, 2, 3]
        .map(() => pickByFame(a, Math.random))
        .filter((f) => total + f.revenue <= vault);
      if (options.length)
        total += options.sort(
          (x, y) => Math.abs(x.revenue - left) - Math.abs(y.revenue - left),
        )[0].revenue;
    });
    best += total / vault;
  }
  if (day <= sample) {
    console.log(`\nDay ${day}: vault ${million(vault)}`);
    questions.forEach((q, i) => {
      const some = [...answers[i]]
        .sort((a, b) => b.ratings - a.ratings)
        .slice(0, 4)
        .map((f) => `${f.title} ${million(f.revenue)}`);
      console.log(
        `  ${i + 1}. ${questionText(q, "en")} | ${questionText(q, "sk")}\n     ${answers[i].length} well-known answers: ${some.join(", ")}`,
      );
    });
  }
  asked.push(
    ...questions
      .filter((q) => q.tags.length === 3)
      .map((q) => questionText(q, "sk")),
  );
  past.unshift(questions);
}
console.log(
  `\n${days} days: ${seen.size} different questions, ${repeated} repeated (${tooSoon} within ${MEMORY_DAYS} days); vaults ${million(Math.min(...vaults))}–${million(Math.max(...vaults))}`,
);
console.log(
  `first film that comes to mind: caught ${Math.round(caught / days)}%; a careful player who knows every amount: ${Math.round(best / days)}% of the vault`,
);
console.log(
  `${asked.length} questions with three labels, e.g.`,
  asked.slice(0, 12),
);
