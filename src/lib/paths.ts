import type { Route } from "next";
import { DEFAULT_LANG, localize, type Lang } from "@/i18n/config";

/** URL helpers — kept separate from gita.ts so client code doesn't bundle all content. */
export function shlokPath(s: { chapter: number; verse: number }, lang: Lang = DEFAULT_LANG): Route {
  return localize(lang, `/shlok/${s.chapter}/${s.verse}`);
}

export function chapterPath(chapter: number, lang: Lang = DEFAULT_LANG): Route {
  return localize(lang, `/chapters/${chapter}`);
}

export function moodPath(mood: string, lang: Lang = DEFAULT_LANG): Route {
  return localize(lang, `/mood/${mood}`);
}
