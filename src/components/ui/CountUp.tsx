"use client";
import { useEffect, useState } from "react";

/** Counts from 0 up to `to` with an ease-out. */
export function CountUp({
  to,
  durationMs = 1400,
}: {
  to: number;
  durationMs?: number;
}) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, durationMs]);
  return <>{value}</>;
}
