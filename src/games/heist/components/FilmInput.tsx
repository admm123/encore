"use client";
import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocale, useT } from "@/i18n/client";
import { loadFilms } from "../lib/api";
import { MIN_LETTERS, searchFilms, type Suggestion } from "../lib/search";

/** Type a film and pick it from the suggestions (mouse, touch, or ↑ ↓ Enter). */
export function FilmInput({
  disabled,
  onPick,
}: {
  disabled: boolean;
  onPick: (film: Suggestion) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<Awaited<
    ReturnType<typeof loadFilms>
  > | null>(null);
  const [typed, setTyped] = useState("");
  const [active, setActive] = useState(0);
  const query = useDeferredValue(typed);

  useEffect(() => {
    let gone = false;
    loadFilms().then(
      (i) => !gone && setIndex(i),
      () => {},
    );
    input.current?.focus({ preventScroll: true });
    return () => {
      gone = true;
    };
  }, []);

  const found = useMemo(
    () => (index ? searchFilms(index, query) : []),
    [index, query],
  );
  const title = (f: Suggestion) => (locale === "sk" && f.titleSk) || f.title;
  const other = (f: Suggestion) =>
    f.titleSk && f.titleSk !== f.title
      ? locale === "sk"
        ? f.title
        : f.titleSk
      : null;

  const pick = (film: Suggestion | undefined) => {
    if (!film || disabled) return;
    setTyped("");
    setActive(0);
    input.current?.focus({ preventScroll: true });
    onPick(film);
  };
  const searching = query.trim().length >= MIN_LETTERS && index !== null;

  return (
    <div className="w-full text-left">
      <input
        ref={input}
        role="combobox"
        aria-label={t.heist.label}
        aria-expanded={found.length > 0}
        aria-controls={listId}
        aria-activedescendant={
          found[active] ? `${listId}-${active}` : undefined
        }
        aria-autocomplete="list"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        maxLength={80}
        value={typed}
        placeholder={t.heist.placeholder}
        onChange={(e) => {
          setTyped(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (found.length)
              setActive(
                (active + (e.key === "ArrowDown" ? 1 : found.length - 1)) %
                  found.length,
              );
          } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            // fast typing: the list may still show the matches of the text before
            if (query === typed) pick(found[active]);
          }
        }}
        className="w-full rounded-2xl border border-white/20 bg-black/40 px-5 py-3 text-lg sm:py-4 outline-none transition placeholder:text-white/40 focus:border-emerald-300"
      />
      {searching && (found.length === 0 || found[0].fuzzy) && (
        <p className="px-5 pt-2 text-sm text-white/60">
          {found.length ? t.heist.didYouMean : t.heist.unknown}
        </p>
      )}
      <ul
        id={listId}
        role="listbox"
        aria-label={t.heist.label}
        className={
          found.length
            ? "mt-2 overflow-hidden rounded-2xl border border-white/15 bg-[#0d1513]"
            : "hidden"
        }
      >
        {found.map((f, i) => (
          <li
            key={f.id}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            onPointerMove={() => setActive(i)}
            onMouseDown={
              (e) => e.preventDefault() /* the keyboard stays open on phones */
            }
            onClick={() => pick(f)}
            className={`flex cursor-pointer items-baseline gap-2 px-5 py-2.5 sm:py-3 ${i === active ? "bg-emerald-400/20" : ""}`}
          >
            <span className="min-w-0 truncate font-semibold">{title(f)}</span>
            <span className="shrink-0 text-sm text-white/50">{f.year}</span>
            {other(f) && (
              <span className="hidden min-w-0 truncate text-sm text-white/40 sm:inline">
                {other(f)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
