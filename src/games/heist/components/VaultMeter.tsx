"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";

/** The bar leaves room behind the limit, so going over can be seen. */
const LIMIT_AT = 0.85;
export const COUNT_SECONDS = 1.6;

/** How full the bag is. The money counts up, so nobody knows right away whether it's too much. */
export function VaultMeter({
  total,
  from,
  vault,
}: {
  total: number;
  from: number;
  vault: number;
}) {
  const t = useT();
  const money = useMotionValue(from);
  const [shown, setShown] = useState(from);
  const width = useTransform(
    money,
    (m) => `${Math.min(1, (m / vault) * LIMIT_AT) * 100}%`,
  );

  useEffect(() => {
    const stop = money.on("change", (m) => setShown(Math.round(m)));
    const run = animate(money, total, {
      duration: COUNT_SECONDS,
      ease: [0.2, 0.6, 0.2, 1],
    });
    return () => {
      run.stop();
      stop();
    };
  }, [money, total]);

  const over = shown > vault;
  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-4">
        <div className="text-left">
          <p className="text-xs uppercase tracking-widest text-white/50">
            {t.heist.inBag}
          </p>
          <p
            className={`font-display text-3xl font-extrabold tabular-nums sm:text-4xl ${over ? "text-red-400" : "text-emerald-300"}`}
          >
            {t.money(shown)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-white/50">
            {t.heist.inVault}
          </p>
          <p className="font-display text-xl font-bold tabular-nums sm:text-2xl">
            {t.money(vault)}
          </p>
        </div>
      </div>
      <div className="relative mt-3 h-5 rounded-full bg-white/10">
        <motion.div
          style={{ width }}
          className={`h-full rounded-full ${over ? "bg-red-500" : "bg-emerald-400"}`}
        />
        <span
          aria-hidden
          className="absolute -inset-y-1.5 w-1 rounded bg-red-500"
          style={{ left: `${LIMIT_AT * 100}%` }}
        />
      </div>
      <p
        className={`mt-2 text-right text-sm tabular-nums ${over ? "text-red-300" : "text-white/60"}`}
      >
        {over
          ? t.heist.over(t.money(shown - vault))
          : t.heist.left(t.money(vault - shown))}
      </p>
    </div>
  );
}
