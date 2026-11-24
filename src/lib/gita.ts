import chapter02 from "@/content/sanskrit/chapter-02.json";
import chapter03 from "@/content/sanskrit/chapter-03.json";
import chapter18 from "@/content/sanskrit/chapter-18.json";
import { CHAPTER_02 } from "@/content/explanations/chapter-02";
import { CHAPTER_03 } from "@/content/explanations/chapter-03";
import { CHAPTER_18 } from "@/content/explanations/chapter-18";
import { CHAPTERS } from "@/content/chapters";
import { MOODS } from "@/content/moods";
export { shlokPath, chapterPath, moodPath } from "./paths";
export { SPEAKER_NAMES } from "./speakers";
import type { Explanation, MoodId, SanskritVerse, Shlok } from "@/types/gita";

/**
 * Single source of truth for Gita content.
 * To add a chapter: run scripts/import-sanskrit.mjs, write its explanations file,
 * and register both here.
 */
const SOURCES: { sanskrit: SanskritVerse[]; explanations: Record<number, Explanation> }[] = [
  { sanskrit: chapter02 as SanskritVerse[], explanations: CHAPTER_02 },
  { sanskrit: chapter03 as SanskritVerse[], explanations: CHAPTER_03 },
  { sanskrit: chapter18 as SanskritVerse[], explanations: CHAPTER_18 },
];

function build(): Shlok[] {
  const out: Shlok[] = [];
  for (const { sanskrit, explanations } of SOURCES) {
    for (const v of sanskrit) {
      const e = explanations[v.verse];
      if (!e) throw new Error(`Missing explanation for ${v.chapter}.${v.verse}`);
      out.push({ ...v, ...e, id: `${v.chapter}.${v.verse}` });
    }
  }
  return out;
}

const ALL: Shlok[] = build();
const BY_ID = new Map(ALL.map((s) => [s.id, s]));

export function getAllShloks(): Shlok[] {
  return ALL;
}

export function getShlok(chapter: number, verse: number): Shlok | undefined {
  return BY_ID.get(`${chapter}.${verse}`);
}

export function getShlokById(id: string): Shlok | undefined {
  return BY_ID.get(id);
}

export function getChapterShloks(chapter: number): Shlok[] {
  return ALL.filter((s) => s.chapter === chapter);
}

export function getMoodShloks(mood: MoodId): Shlok[] {
  const list = ALL.filter((s) => s.moods?.includes(mood));
  // Famous verses first, then natural order.
  return [...list.filter((s) => s.highlight), ...list.filter((s) => !s.highlight)];
}

/** Chapters that have content in the app right now. */
export function getAvailableChapterNumbers(): number[] {
  return [...new Set(ALL.map((s) => s.chapter))];
}

export function getChapter(n: number) {
  return CHAPTERS.find((c) => c.number === n);
}

export function getMood(id: string) {
  return MOODS.find((m) => m.id === id);
}

/**
 * "For You" feed: famous verses spread evenly through the full chapter flow,
 * so the very first swipes are the strongest ones. Deterministic → static-renderable.
 */
export function getForYouFeed(): Shlok[] {
  const highlights = ALL.filter((s) => s.highlight);
  const rest = ALL.filter((s) => !s.highlight);
  const out: Shlok[] = [];
  // Lead with the most iconic verse.
  const lead = highlights.find((s) => s.id === "2.47");
  const hl = lead ? [lead, ...highlights.filter((s) => s !== lead)] : highlights;
  const gap = Math.max(1, Math.floor(rest.length / hl.length));
  let r = 0;
  for (const h of hl) {
    out.push(h);
    for (let i = 0; i < gap && r < rest.length; i++) out.push(rest[r++]);
  }
  while (r < rest.length) out.push(rest[r++]);
  return out;
}

export function getNeighbours(s: Shlok): { prev?: Shlok; next?: Shlok } {
  const i = ALL.indexOf(s);
  return { prev: ALL[i - 1], next: ALL[i + 1] };
}
