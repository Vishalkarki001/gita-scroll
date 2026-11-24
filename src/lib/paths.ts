import type { Route } from "next";

/** URL helpers — kept separate from gita.ts so client code doesn't bundle all content. */
export function shlokPath(s: { chapter: number; verse: number }): Route {
  return `/shlok/${s.chapter}/${s.verse}` as Route;
}

export function chapterPath(chapter: number): Route {
  return `/chapters/${chapter}` as Route;
}

export function moodPath(mood: string): Route {
  return `/mood/${mood}` as Route;
}
