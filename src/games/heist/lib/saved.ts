/** Which heists this browser played: today's (one try) and the practice one that is still going on. */
type Saved = {
  /** done: the heist is over (got away or caught), not just started */
  daily?: { day: string; id: string; done?: boolean };
  practice?: string;
  /** practice questions this browser was shown lately (questionKey), so practice brings new ones */
  seen?: string[];
};
const KEY = "encore:heist:v1";

export function loadSaved(): Saved {
  try {
    return (
      (JSON.parse(localStorage.getItem(KEY) ?? "{}") as Saved | null) ?? {}
    );
  } catch {
    return {};
  }
}

/** How many practice questions are remembered: more than a long evening of practice. */
const SEEN_MAX = 400;

/** Remembers a practice question as seen. */
export function sawQuestion(key: string) {
  const seen = loadSaved().seen ?? [];
  if (!seen.includes(key)) store({ seen: [...seen, key].slice(-SEEN_MAX) });
}

export function store(change: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadSaved(), ...change }));
  } catch {}
}
