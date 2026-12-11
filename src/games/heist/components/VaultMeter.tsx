"use client";
import { animate, useMotionValue } from "motion/react";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";

/**
 * How much is in the bag. The money counts up while the robber runs (`seconds`), so nobody knows
 * right away whether it's too much.
 */
export function VaultMeter({
  total,
  from,
  vault,
  seconds,
}: {
  total: number;
  from: number;
  vault: number;
  seconds: number;
}) {
  const t = useT();
  const money = useMotionValue(from);
  const [shown, setShown] = useState(from);

  useEffect(() => {
    const stop = money.on("change", (m) => setShown(Math.round(m)));
    const run = animate(money, total, {
      duration: seconds,
      ease: [0.2, 0.6, 0.2, 1],
    });
    return () => {
      run.stop();
      stop();
    };
  }, [money, total, seconds]);

  const over = shown > vault;
  return (
    <div className="w-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
      <div className="flex items-end justify-between gap-4">
        <div className="text-left">
          <p className="text-xs uppercase tracking-widest text-white/50">
            {t.heist.inBag}
          </p>
          <p
            className={`font-display text-2xl font-extrabold tabular-nums sm:text-4xl ${over ? "text-red-400" : "text-emerald-300"}`}
          >
            {t.money(shown)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-white/50">
            {t.heist.inVault}
          </p>
          <p className="font-display text-lg font-bold tabular-nums sm:text-2xl">
            {t.money(vault)}
          </p>
        </div>
      </div>
      <p
        className={`mt-1 text-right text-sm tabular-nums ${over ? "text-red-300" : "text-white/60"}`}
      >
        {over
          ? t.heist.over(t.money(shown - vault))
          : t.heist.left(t.money(vault - shown))}
      </p>
    </div>
  );
}
