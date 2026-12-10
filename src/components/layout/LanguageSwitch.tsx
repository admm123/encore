"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLocale, useT } from "@/i18n/client";
import { LOCALE_COOKIE, LOCALES, type Locale } from "@/i18n/config";

const YEAR_S = 365 * 24 * 60 * 60;

/**
 * EN | SK in the header. The choice is kept in a cookie, so the server can answer in the right
 * language; a running game goes on. On phones only the other language is shown, to save space.
 */
export function LanguageSwitch() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const choose = (next: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${YEAR_S}; samesite=lax`;
    startTransition(() => router.refresh());
  };
  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={`flex rounded-full border border-white/10 p-0.5 text-[11px] font-bold transition ${pending ? "opacity-50" : ""}`}
    >
      {LOCALES.map((l) => {
        const active = l.id === locale;
        return (
          <button
            key={l.id}
            lang={l.id}
            title={l.name}
            aria-label={l.name}
            aria-pressed={active}
            onClick={() => !active && choose(l.id)}
            className={`rounded-full px-2 py-1 transition ${active ? "hidden bg-white/15 text-white sm:block" : "text-white/50 hover:text-white"}`}
          >
            {l.short}
          </button>
        );
      })}
    </div>
  );
}
