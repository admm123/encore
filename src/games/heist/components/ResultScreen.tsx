"use client";
import { motion } from "motion/react";
import { Spinner } from "@/components/ui/Spinner";
import { useLocale, useT } from "@/i18n/client";
import { questionText } from "../lib/catalog";
import { percentOf } from "../lib/percent";
import type { HeistFilmInfo, HeistState } from "../types";
import { Credits } from "./Credits";
import { FilmPoster } from "./FilmPoster";
import { Ranking } from "./Ranking";

export function ResultScreen({
  state,
  busy,
  onPractice,
  onHome,
}: {
  state: HeistState;
  busy: boolean;
  onPractice: () => void;
  onHome: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const caught = state.phase === "caught";
  const percent = percentOf(state.total, state.vault);
  const verdict =
    t.heist.verdicts[
      percent >= 97 ? 0 : percent >= 85 ? 1 : percent >= 50 ? 2 : 3
    ];
  const title = (f: HeistFilmInfo) => (locale === "sk" && f.titleSk) || f.title;

  return (
    <motion.main
      className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center sm:px-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <p className="text-sm text-white/60">
        {state.day
          ? t.heist.daily(t.date(new Date(`${state.day}T12:00:00`)))
          : t.heist.practice}
      </p>
      <h1
        className={`font-display mt-2 text-4xl font-extrabold tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-6xl ${caught ? "text-red-400" : ""}`}
      >
        {caught
          ? t.heist.caught
          : state.total > 0
            ? t.heist.escaped
            : t.heist.empty}
      </h1>
      {caught ? (
        <p className="mt-4 text-lg text-white/70">
          {t.heist.lost(t.money(state.total))}
        </p>
      ) : (
        state.total > 0 && (
          <>
            <p className="font-display mt-4 text-5xl font-extrabold tabular-nums text-emerald-300 drop-shadow-[0_0_30px_rgba(110,231,183,0.45)] sm:text-7xl">
              {t.money(state.total)}
            </p>
            <p className="mt-2 text-lg font-semibold">
              {t.heist.ofVault(percent)}
            </p>
            <p className="mt-3 text-lg text-white/70">{verdict}</p>
          </>
        )
      )}
      <p className="mt-2 text-sm text-white/50">
        {t.heist.inVault}: {t.money(state.vault)}
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={onPractice}
          disabled={busy}
          className="btn-primary inline-flex items-center justify-center gap-2 px-10 disabled:opacity-40"
        >
          {busy && <Spinner />}
          {t.heist.startPractice}
        </button>
        <button onClick={onHome} className="btn-ghost px-8">
          ←<span className="sr-only"> The Heist</span>
        </button>
      </div>
      {state.day && (
        <p className="mt-4 text-sm text-white/50">{t.heist.tomorrow}</p>
      )}
      {state.day && <Ranking id={state.id} />}

      <h2 className="font-display mt-12 self-start text-xl font-bold">
        {t.heist.yourFilms}
      </h2>
      <ol className="mt-4 w-full space-y-3 text-left">
        {state.reveal?.map(({ question, films }, i) => {
          const film = state.answers[i]?.film;
          return (
            <li
              key={i}
              className="flex gap-4 rounded-2xl border border-white/10 bg-black/45 p-4 backdrop-blur-sm"
            >
              {film && <FilmPoster film={film} className="w-14" />}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-white/60">
                  {questionText(question, locale)}
                </p>
                <p className="mt-0.5 flex flex-wrap justify-between gap-x-4 text-lg font-bold">
                  {film ? (
                    title(film)
                  ) : (
                    <span className="font-normal text-white/40">
                      {t.heist.noAnswer}
                    </span>
                  )}
                  {film && (
                    <span className="tabular-nums text-emerald-300">
                      {t.money(film.revenue)}
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-white/50">
                  {t.heist.couldHave}{" "}
                  {films
                    .map((f) => `${title(f)} (${t.money(f.revenue)})`)
                    .join(" · ")}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-10">
        <Credits />
      </div>
    </motion.main>
  );
}
