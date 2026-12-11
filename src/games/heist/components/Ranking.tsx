"use client";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import { readRanking } from "../lib/api";
import type { HeistRanking } from "../types";

/** below this many players a percentage says little: the place is shown instead */
const PERCENT_FROM = 20;

/** How today's other players did, loaded fresh: no names, only results. */
export function Ranking({ id }: { id: string }) {
  const t = useT();
  const [ranking, setRanking] = useState<HeistRanking | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let gone = false;
    readRanking(id).then(
      (r) => !gone && setRanking(r),
      () => !gone && setFailed(true),
    );
    return () => {
      gone = true;
    };
  }, [id]);

  if (failed) return null;
  const r = ranking;
  return (
    <section className="mt-10 w-full rounded-3xl border border-white/10 bg-black/40 p-5 text-left backdrop-blur-sm sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-xl font-bold">
          {t.heist.ranking.title}
        </h2>
        {r && r.players > 1 && (
          <span className="text-sm text-white/50">
            {t.heist.ranking.players(r.players)}
          </span>
        )}
      </div>
      {!r ? (
        <div className="mt-4 h-44 animate-pulse rounded-2xl bg-white/5" />
      ) : r.players === 1 ? (
        <p className="mt-3 text-white/70">{t.heist.ranking.first}</p>
      ) : (
        <>
          <p className="font-display mt-2 text-2xl font-extrabold text-emerald-300 sm:text-3xl">
            {r.players >= PERCENT_FROM && r.beaten !== null && r.beaten > 0
              ? t.heist.ranking.better(r.beaten)
              : t.heist.ranking.place(r.place, r.players)}
          </p>
          <Chart ranking={r} />
        </>
      )}
    </section>
  );
}

/**
 * One line: how many players took how much of the vault, in steps of 10 %, with a dot for "you".
 * Hover or tap shows the exact count of a step; a table says the same for screen readers.
 */
function Chart({ ranking }: { ranking: HeistRanking }) {
  const t = useT();
  const still = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const { counts, mine } = ranking;
  const steps = counts.length;
  const top = Math.max(...counts) * 1.15 || 1;
  const x = (i: number) => ((i + 0.5) / steps) * 100;
  const y = (n: number) => 100 - (n / top) * 100;
  const line = counts
    .map((n, i) => `${i ? "L" : "M"}${x(i)} ${y(n)}`)
    .join(" ");
  const myStep = Math.min(steps - 1, Math.floor(mine / 10));
  const range = (i: number) =>
    t.heist.ranking.step(i * 10, i === steps - 1 ? 100 : i * 10 + 9);
  const at = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * steps);
    setHover(Math.max(0, Math.min(steps - 1, i)));
  };

  return (
    <figure className="mt-5">
      <div
        role="img"
        aria-label={t.heist.ranking.chart(ranking.players, mine)}
        className="relative h-40 touch-none select-none sm:h-44"
        onPointerMove={at}
        onPointerDown={at}
        onPointerLeave={() => setHover(null)}
      >
        {/* light guide lines: a quarter, half and three quarters of the highest count */}
        {[0.25, 0.5, 0.75].map((f) => (
          <div
            key={f}
            aria-hidden
            className="absolute inset-x-0 border-t border-white/5"
            style={{ top: `${100 - (f * 100) / 1.15}%` }}
          />
        ))}
        {/* drawn from left to right (a dash animation would break the non-scaling line) */}
        <motion.svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          initial={still ? false : { clipPath: "inset(-10% 100% -10% 0)" }}
          animate={{ clipPath: "inset(-10% 0% -10% 0)" }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        >
          <defs>
            <linearGradient id="heist-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#6ee7b7" stopOpacity="0.22" />
              <stop offset="1" stopColor="#6ee7b7" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`${line} L${x(steps - 1)} 100 L${x(0)} 100 Z`}
            fill="url(#heist-area)"
          />
          <path
            d={line}
            fill="none"
            stroke="#6ee7b7"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 border-t border-white/25"
        />

        {hover !== null && (
          <div
            aria-hidden
            className="absolute inset-y-0 border-l border-dashed border-white/30"
            style={{ left: `${x(hover)}%` }}
          />
        )}
        {/* you */}
        <motion.div
          aria-hidden
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${x(myStep)}%`, top: `${y(counts[myStep])}%` }}
          initial={still ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            delay: 1.1,
            type: "spring",
            stiffness: 300,
            damping: 16,
          }}
        >
          <span className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-full bg-amber-300 px-2 py-0.5 text-xs font-bold whitespace-nowrap text-black">
            {t.heist.ranking.you} · {t.heist.ranking.percent(mine)}
          </span>
          <span className="block size-3.5 rounded-full border-2 border-[#0b1110] bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.8)]" />
        </motion.div>
        {hover !== null && (
          <div
            aria-hidden
            className={`absolute top-0 rounded-lg border border-white/15 bg-[#0b1110]/95 px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lg ${hover < steps / 2 ? "" : "-translate-x-full"}`}
            style={{
              left: `calc(${x(hover)}% ${hover < steps / 2 ? "+ 8px" : "- 8px"})`,
            }}
          >
            <span className="text-white/60">{range(hover)}</span>{" "}
            <strong className="tabular-nums">
              {t.heist.ranking.players(counts[hover])}
            </strong>
          </div>
        )}
      </div>
      <div
        aria-hidden
        className="mt-1.5 flex justify-between text-xs text-white/50 tabular-nums"
      >
        {[0, 50, 100].map((n) => (
          <span key={n}>{t.heist.ranking.percent(n)}</span>
        ))}
      </div>
      <figcaption className="mt-1 flex flex-wrap justify-between gap-x-4 text-xs text-white/40">
        <span>{t.heist.ranking.axis}</span>
        <span>{t.heist.ranking.caughtNote}</span>
      </figcaption>
      <table className="sr-only">
        <caption>{t.heist.ranking.axis}</caption>
        <tbody>
          {counts.map((n, i) => (
            <tr key={i}>
              <th scope="row">{range(i)}</th>
              <td>{t.heist.ranking.players(n)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
