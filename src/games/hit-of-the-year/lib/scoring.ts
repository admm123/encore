import type { Answer } from "../types";

export const countCorrect = (answers: Answer[]) => answers.filter((a) => a.correct).length;

/** How many correct answers in a row, counting back from the latest. */
export function currentStreak(answers: Answer[]): number {
  let s = 0;
  for (let i = answers.length - 1; i >= 0 && answers[i].correct; i--) s++;
  return s;
}

export function verdictFor(share: number): string {
  if (share >= 0.8) return "You're a walking hit parade! 🏆";
  if (share >= 0.55) return "Excellent! Any radio station would hire you. 📻";
  if (share >= 0.3) return "Solid, but put a few more records on. 🎧";
  return "Time for a Czechoslovak hits marathon! 💿";
}
