/** The site's languages. Adding one = one entry here + one file in messages/. */
export const LOCALES = [
  { id: "en", short: "EN", name: "English" },
  { id: "sk", short: "SK", name: "Slovenčina" },
] as const;

export type Locale = (typeof LOCALES)[number]["id"];

export const DEFAULT_LOCALE: Locale = "en";
/** Set only when the visitor picks a language themselves. */
export const LOCALE_COOKIE = "encore-language";

/** Browser languages that get a site language by default: Czech readers understand Slovak better than English. */
const FROM_BROWSER: Record<string, Locale> = { en: "en", sk: "sk", cs: "sk" };

/** The chosen language, otherwise the first one the browser prefers that we know. */
export function pickLocale(
  chosen: string | undefined,
  acceptLanguage: string | null,
): Locale {
  const known = LOCALES.find((l) => l.id === chosen);
  if (known) return known.id;
  const preferred = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { lang: tag.split("-")[0], q: q ? Number(q.split("=")[1]) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { lang } of preferred)
    if (lang in FROM_BROWSER) return FROM_BROWSER[lang];
  return DEFAULT_LOCALE;
}
