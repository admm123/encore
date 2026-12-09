"use client";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** A headline number that counts up when it scrolls into view. */
export function StatTile({
  label,
  value,
  note,
  delay = 0,
}: {
  label: string;
  value: number;
  note?: string;
  delay?: number;
}) {
  const [shown, setShown] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1200);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value]);

  return (
    <motion.div
      className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      onViewportEnter={() => setStarted(true)}
    >
      <p className="text-sm text-white/60">{label}</p>
      <p className="font-display mt-1 text-4xl font-extrabold tabular-nums">
        {compact.format(shown)}
      </p>
      {note && <p className="mt-1 text-xs text-white/40">{note}</p>}
    </motion.div>
  );
}
