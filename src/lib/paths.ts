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

// ---------------------------------------------------------------------------------------------
// Public "Gita library" pages (no login; indexed by search engines). Readable English slugs.
// ---------------------------------------------------------------------------------------------

/** Mood id → URL slug for the public topic pages ("gussa" → "anger"). */
export const TOPIC_SLUGS: Record<string, string> = {
  stress: "stress",
  gussa: "anger",
  darr: "fear-and-anxiety",
  dukh: "grief-and-loss",
  motivation: "motivation",
  confusion: "confusion-and-decisions",
  focus: "focus-and-study",
  failure: "failure",
  overthinking: "overthinking",
  shanti: "peace-of-mind",
};
export const SLUG_TO_MOOD: Record<string, string> = Object.fromEntries(Object.entries(TOPIC_SLUGS).map(([m, s]) => [s, m]));

export function gitaHubPath(lang: Lang = DEFAULT_LANG): Route {
  return localize(lang, "/bhagavad-gita");
}
export function gitaChapterPath(chapter: number, lang: Lang = DEFAULT_LANG): Route {
  return localize(lang, `/bhagavad-gita/chapter-${chapter}`);
}
export function gitaVersePath(s: { chapter: number; verse: number }, lang: Lang = DEFAULT_LANG): Route {
  return localize(lang, `/bhagavad-gita/chapter-${s.chapter}/verse-${s.verse}`);
}
export function gitaTopicPath(mood: string, lang: Lang = DEFAULT_LANG): Route {
  return localize(lang, `/bhagavad-gita/for/${TOPIC_SLUGS[mood] ?? mood}`);
}
