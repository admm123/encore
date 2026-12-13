"use client";
import { useCallback, useEffect, useState } from "react";
import { loadPool } from "../lib/api";
import type { Pool } from "../lib/questions";

/** A territory's questions; `retry` after a failed load. */
export function usePool(code: string) {
  const [pool, setPool] = useState<Pool | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    loadPool(code).then(setPool, () => setFailed(true));
  }, [code]);
  useEffect(load, [load]);
  return { pool, failed, retry: load };
}
