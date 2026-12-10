"use client";
import { useT } from "@/i18n/client";
import { useEffect, useState } from "react";

/** A play count that counts up from 0 (when `animate`), e.g. "12,345". */
export function PlaysCounter({
  value,
  animate,
  ms = 1100,
}: {
  value: number;
  animate: boolean;
  ms?: number;
}) {
  const t = useT();
  const [shown, setShown] = useState(animate ? 0 : value);
  useEffect(() => {
    if (!animate) return setShown(value);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setShown(Math.round(value * (1 - (1 - t) ** 3))); // ease out
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, animate, ms]);
  return <span className="tabular-nums">{t.number(shown)}</span>;
}
