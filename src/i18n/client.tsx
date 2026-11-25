"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Route } from "next";
import { DEFAULT_LANG, localize, type Lang } from "./config";
import { DICTS, type Dict } from "./dictionaries";

interface I18n {
  lang: Lang;
  t: Dict;
  /** Path in the current language: href("/chapters") → "/en/chapters" in English. */
  href: (path: string) => Route;
}

const I18nContext = createContext<I18n>({
  lang: DEFAULT_LANG,
  t: DICTS[DEFAULT_LANG],
  href: (path) => localize(DEFAULT_LANG, path),
});

/** Provided once in the root layout; the dictionaries are small, so the client picks its own by language. */
export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <I18nContext.Provider value={{ lang, t: DICTS[lang], href: (path) => localize(lang, path) }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
