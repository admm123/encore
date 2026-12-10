"use client";
import { useT } from "@/i18n/client";
import Link from "next/link";
import type { GenreOption } from "../types";

/** The genre to play. Choosing one reloads the page with ?genre=<id>; genres without songs show as "soon". */
export function GenrePicker({
  genres,
  selectedId,
}: {
  genres: GenreOption[];
  selectedId: string;
}) {
  const { intro: t, nav } = useT();
  return (
    <div className="w-full max-w-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/40">
        {t.genre}
      </p>
      <div
        className="mt-3 flex flex-wrap justify-center gap-2"
        role="radiogroup"
        aria-label={t.genre}
      >
        {genres.map((g) => {
          const selected = g.id === selectedId;
          const base =
            "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition";
          const body = (
            <>
              <span className="text-base">{g.emoji}</span>
              <span>{g.name}</span>
              {g.status !== "live" && (
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/50">
                  {t.soon}
                </span>
              )}
            </>
          );
          if (g.status !== "live") {
            return (
              <span
                key={g.id}
                role="radio"
                aria-checked={false}
                aria-disabled
                title={nav.comingSoon}
                className={`${base} cursor-not-allowed border-white/5 text-white/30`}
              >
                {body}
              </span>
            );
          }
          return (
            <Link
              key={g.id}
              href={{ query: { genre: g.id } }}
              replace
              scroll={false}
              role="radio"
              aria-checked={selected}
              className={`${base} ${
                selected
                  ? "border-white bg-white text-black"
                  : "border-white/20 text-white/80 hover:border-white/50 hover:text-white"
              }`}
            >
              {body}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
