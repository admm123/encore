/** Which heists this browser played: today's (one try) and the practice one that is still going on. */
type Saved = { daily?: { day: string; id: string }; practice?: string };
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
