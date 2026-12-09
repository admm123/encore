"use client";
import Link from "next/link";
import type { EditionOption } from "../types";

/**
 * "Songs from": the song set of the game. Choosing one reloads the page with ?edition=<id>,
 * so the server loads that edition's rounds. Editions without songs yet show as "soon".
 */
export function EditionPicker({
  editions,
  selectedId,
}: {
  editions: EditionOption[];
  selectedId: string;
}) {
  return (
    <div className="w-full max-w-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/40">
        Songs from
      </p>
      <div
        className="mt-3 flex flex-wrap justify-center gap-2"
        role="radiogroup"
        aria-label="Songs from"
      >
        {editions.map((e) => {
          const selected = e.id === selectedId;
          const live = e.status === "live";
          const body = (
            <>
              <span className="text-base">{e.flag}</span>
              <span>{e.name}</span>
              {!live && (
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/50">
                  soon
                </span>
              )}
            </>
          );
          const base =
            "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition";
          if (!live) {
            return (
              <span
                key={e.id}
                role="radio"
                aria-checked={false}
                aria-disabled
                title="Coming soon"
                className={`${base} cursor-not-allowed border-white/5 text-white/30`}
              >
                {body}
              </span>
            );
          }
          return (
            <Link
              key={e.id}
              href={{ query: { edition: e.id } }}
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
