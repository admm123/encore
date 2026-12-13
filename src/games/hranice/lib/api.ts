import type { Pool } from "./questions";

const pools = new Map<string, Promise<Pool>>();

/** A territory's questions, loaded once per page visit. */
export function loadPool(code: string): Promise<Pool> {
  let pool = pools.get(code);
  if (!pool) {
    pool = fetch(`/api/games/hranice/questions?country=${code}`).then((r) => {
      if (!r.ok) throw new Error(`questions ${code}: ${r.status}`);
      return r.json() as Promise<Pool>;
    });
    pool.catch(() => pools.delete(code));
    pools.set(code, pool);
  }
  return pool;
}
