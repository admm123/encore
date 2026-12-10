"use client";
import { useT } from "@/i18n/client";
import { ROUND_COUNTS } from "../config";

/** How many rounds the game has. */
export function LengthPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (rounds: number) => void;
}) {
  const { intro: t } = useT();
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/40">
        {t.rounds}
      </p>
      <div
        className="mt-3 inline-flex rounded-full border border-white/15 bg-white/[0.04] p-1"
        role="radiogroup"
        aria-label={t.rounds}
      >
        {ROUND_COUNTS.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            onClick={() => onChange(n)}
            className={`min-w-14 rounded-full px-4 py-1.5 text-sm font-bold tabular-nums transition ${
              n === value
                ? "bg-white text-black"
                : "text-white/70 hover:text-white"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
