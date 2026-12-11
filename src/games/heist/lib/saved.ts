/** Which heists this browser played: today's (one try) and the practice one that is still going on. */
type Saved = {
  /** done: the heist is over (got away or caught), not just started */
  daily?: { day: string; id: string; done?: boolean };
  practice?: string;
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

export function store(change: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadSaved(), ...change }));
  } catch {}
}
