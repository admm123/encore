/**
 * Songs or films this browser was dealt lately, so the next game gets different ones.
 * Only their ids, kept in localStorage; nothing about the player.
 */
export function recentlySeen(storageKey: string, limit: number) {
  const load = (): number[] => {
    try {
      const ids = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      return Array.isArray(ids) ? ids.filter(Number.isFinite) : [];
    } catch {
      return [];
    }
  };
  const add = (ids: number[]) => {
    try {
      const next = [...load().filter((id) => !ids.includes(id)), ...ids];
      localStorage.setItem(storageKey, JSON.stringify(next.slice(-limit)));
    } catch {
      // storage full or blocked: the game still deals randomly
    }
  };
  return { load, add };
}
