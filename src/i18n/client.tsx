"use client";
import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { MESSAGES, type Messages } from "./index";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Hands the language the server picked to all client components. */
export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export const useLocale = (): Locale => useContext(LocaleContext);
export const useT = (): Messages => MESSAGES[useLocale()];
