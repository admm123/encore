import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { LOCALE_COOKIE, pickLocale, type Locale } from "./config";
import { MESSAGES, type Messages } from "./index";

/** The visitor's language, for server components (client components: useT, useLocale). */
export const getLocale = cache(async (): Promise<Locale> => {
  const [jar, head] = await Promise.all([cookies(), headers()]);
  return pickLocale(jar.get(LOCALE_COOKIE)?.value, head.get("accept-language"));
});

export const getT = async (): Promise<Messages> => MESSAGES[await getLocale()];
