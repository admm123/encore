"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { loadFilms } from "../lib/api";
import { matchTyped, type Match, type Suggestion } from "../lib/search";

/**
 * Type a film and press Enter. No list while typing: the player has to know the film.
 * A typing error or half a title gets a small question ("Did you mean …? Enter = yes"):
 * Enter again (or a tap on it) takes that film; typing on makes it go away.
 */
export function FilmInput({
  disabled,
  onPick,
}: {
  disabled: boolean;
  /** films of the typed name: usually one, more when several films share it */
  onPick: (films: Suggestion[]) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  /** what Enter found for the text `for`; shown while the text stays the same */
  const [hint, setHint] = useState<{ for: string; match: Match } | null>(null);
  const shown = hint?.for === typed ? hint.match : null;

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);

  const pick = (films: Suggestion[]) => {
    setTyped("");
    setHint(null);
    input.current?.focus({ preventScroll: true });
    onPick(films);
  };

  const enter = async () => {
    if (disabled || !typed.trim()) return;
    if (shown?.kind === "guess") return pick([shown.film]);
    const text = typed;
    const index = await loadFilms().catch(() => null);
    if (!index) return;
    const match = matchTyped(index, text);
    if (match.kind === "exact") pick(match.films);
    else setHint({ for: text, match });
  };

  const name = (f: Suggestion) => (locale === "sk" && f.titleSk) || f.title;

  return (
    <div className="w-full text-left">
      <input
        ref={input}
        aria-label={t.heist.label}
        aria-describedby="heist-hint"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="go"
        maxLength={80}
        value={typed}
        placeholder={t.heist.placeholder}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            void enter();
          } else if (e.key === "Escape") setHint(null);
        }}
        className="w-full rounded-xl border border-white/20 bg-black/50 px-4 py-2 text-base outline-none backdrop-blur-sm transition placeholder:text-white/40 focus:border-emerald-300 sm:py-2.5 sm:text-lg"
      />
      <div
        id="heist-hint"
        aria-live="polite"
        className="min-h-5 px-4 pt-1 text-xs sm:text-sm"
      >
        {shown?.kind === "guess" && (
          <button
            type="button"
            onMouseDown={
              (e) => e.preventDefault() /* keeps the keyboard open */
            }
            onClick={() => pick([shown.film])}
            className="text-left text-white/70 hover:text-white"
          >
            {t.heist.didYouMean}{" "}
            <strong className="text-white">{name(shown.film)}</strong>{" "}
            <span className="text-white/50">({shown.film.year})</span>?{" "}
            <span className="ml-1 rounded border border-white/25 px-1.5 py-px text-xs text-emerald-300">
              {t.heist.enterYes}
            </span>
          </button>
        )}
        {shown?.kind === "none" && (
          <span className="text-white/60">{t.heist.unknown}</span>
        )}
      </div>
    </div>
  );
}
