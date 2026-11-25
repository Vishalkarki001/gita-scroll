import chapter01 from "@/content/sanskrit/chapter-01.json";
import chapter02 from "@/content/sanskrit/chapter-02.json";
import chapter03 from "@/content/sanskrit/chapter-03.json";
import chapter04 from "@/content/sanskrit/chapter-04.json";
import chapter05 from "@/content/sanskrit/chapter-05.json";
import chapter06 from "@/content/sanskrit/chapter-06.json";
import chapter07 from "@/content/sanskrit/chapter-07.json";
import chapter08 from "@/content/sanskrit/chapter-08.json";
import chapter09 from "@/content/sanskrit/chapter-09.json";
import chapter10 from "@/content/sanskrit/chapter-10.json";
import chapter11 from "@/content/sanskrit/chapter-11.json";
import chapter12 from "@/content/sanskrit/chapter-12.json";
import chapter13 from "@/content/sanskrit/chapter-13.json";
import chapter14 from "@/content/sanskrit/chapter-14.json";
import chapter15 from "@/content/sanskrit/chapter-15.json";
import chapter16 from "@/content/sanskrit/chapter-16.json";
import chapter17 from "@/content/sanskrit/chapter-17.json";
import chapter18 from "@/content/sanskrit/chapter-18.json";
import { CHAPTER_01 } from "@/content/explanations/chapter-01";
import { CHAPTER_02 } from "@/content/explanations/chapter-02";
import { CHAPTER_03 } from "@/content/explanations/chapter-03";
import { CHAPTER_04 } from "@/content/explanations/chapter-04";
import { CHAPTER_05 } from "@/content/explanations/chapter-05";
import { CHAPTER_06 } from "@/content/explanations/chapter-06";
import { CHAPTER_07 } from "@/content/explanations/chapter-07";
import { CHAPTER_08 } from "@/content/explanations/chapter-08";
import { CHAPTER_09 } from "@/content/explanations/chapter-09";
import { CHAPTER_10 } from "@/content/explanations/chapter-10";
import { CHAPTER_11 } from "@/content/explanations/chapter-11";
import { CHAPTER_12 } from "@/content/explanations/chapter-12";
import { CHAPTER_13 } from "@/content/explanations/chapter-13";
import { CHAPTER_14 } from "@/content/explanations/chapter-14";
import { CHAPTER_15 } from "@/content/explanations/chapter-15";
import { CHAPTER_16 } from "@/content/explanations/chapter-16";
import { CHAPTER_17 } from "@/content/explanations/chapter-17";
import { CHAPTER_18 } from "@/content/explanations/chapter-18";
import { CHAPTER_01_EN } from "@/content/translations/en/chapter-01";
import { CHAPTER_02_EN } from "@/content/translations/en/chapter-02";
import { CHAPTER_03_EN } from "@/content/translations/en/chapter-03";
import { CHAPTER_04_EN } from "@/content/translations/en/chapter-04";
import { CHAPTER_05_EN } from "@/content/translations/en/chapter-05";
import { CHAPTER_06_EN } from "@/content/translations/en/chapter-06";
import { CHAPTER_07_EN } from "@/content/translations/en/chapter-07";
import { CHAPTER_08_EN } from "@/content/translations/en/chapter-08";
import { CHAPTER_09_EN } from "@/content/translations/en/chapter-09";
import { CHAPTER_10_EN } from "@/content/translations/en/chapter-10";
import { CHAPTER_11_EN } from "@/content/translations/en/chapter-11";
import { CHAPTER_12_EN } from "@/content/translations/en/chapter-12";
import { CHAPTER_13_EN } from "@/content/translations/en/chapter-13";
import { CHAPTER_14_EN } from "@/content/translations/en/chapter-14";
import { CHAPTER_15_EN } from "@/content/translations/en/chapter-15";
import { CHAPTER_16_EN } from "@/content/translations/en/chapter-16";
import { CHAPTER_17_EN } from "@/content/translations/en/chapter-17";
import { CHAPTER_18_EN } from "@/content/translations/en/chapter-18";
import { CHAPTER_01_HI } from "@/content/translations/hi/chapter-01";
import { CHAPTER_02_HI } from "@/content/translations/hi/chapter-02";
import { CHAPTER_03_HI } from "@/content/translations/hi/chapter-03";
import { CHAPTER_04_HI } from "@/content/translations/hi/chapter-04";
import { CHAPTER_05_HI } from "@/content/translations/hi/chapter-05";
import { CHAPTER_06_HI } from "@/content/translations/hi/chapter-06";
import { CHAPTER_07_HI } from "@/content/translations/hi/chapter-07";
import { CHAPTER_08_HI } from "@/content/translations/hi/chapter-08";
import { CHAPTER_09_HI } from "@/content/translations/hi/chapter-09";
import { CHAPTER_10_HI } from "@/content/translations/hi/chapter-10";
import { CHAPTER_11_HI } from "@/content/translations/hi/chapter-11";
import { CHAPTER_12_HI } from "@/content/translations/hi/chapter-12";
import { CHAPTER_13_HI } from "@/content/translations/hi/chapter-13";
import { CHAPTER_14_HI } from "@/content/translations/hi/chapter-14";
import { CHAPTER_15_HI } from "@/content/translations/hi/chapter-15";
import { CHAPTER_16_HI } from "@/content/translations/hi/chapter-16";
import { CHAPTER_17_HI } from "@/content/translations/hi/chapter-17";
import { CHAPTER_18_HI } from "@/content/translations/hi/chapter-18";
import { CHAPTERS } from "@/content/chapters";
import { MOODS } from "@/content/moods";
import { CHAPTER_ABOUT, MOOD_TEXT } from "@/content/i18n";
import { DEFAULT_LANG, type Lang } from "@/i18n/config";
export { shlokPath, chapterPath, moodPath } from "./paths";
export { SPEAKER_NAMES, speakerName } from "./speakers";
import type { Chapter, Explanation, Mood, MoodId, SanskritVerse, Shlok, Translation } from "@/types/gita";

/**
 * Single source of truth for Gita content.
 * Sanskrit (public domain) + our Hinglish explanation per verse; English and Hindi translations
 * of the meaning and lesson sit on top. Moods and "highlight" come from the Hinglish file,
 * so feeds have the same verses in the same order in every language.
 */
const SOURCES: { sanskrit: SanskritVerse[]; explanations: Record<number, Explanation> }[] = [
  { sanskrit: chapter01 as SanskritVerse[], explanations: CHAPTER_01 },
  { sanskrit: chapter02 as SanskritVerse[], explanations: CHAPTER_02 },
  { sanskrit: chapter03 as SanskritVerse[], explanations: CHAPTER_03 },
  { sanskrit: chapter04 as SanskritVerse[], explanations: CHAPTER_04 },
  { sanskrit: chapter05 as SanskritVerse[], explanations: CHAPTER_05 },
  { sanskrit: chapter06 as SanskritVerse[], explanations: CHAPTER_06 },
  { sanskrit: chapter07 as SanskritVerse[], explanations: CHAPTER_07 },
  { sanskrit: chapter08 as SanskritVerse[], explanations: CHAPTER_08 },
  { sanskrit: chapter09 as SanskritVerse[], explanations: CHAPTER_09 },
  { sanskrit: chapter10 as SanskritVerse[], explanations: CHAPTER_10 },
  { sanskrit: chapter11 as SanskritVerse[], explanations: CHAPTER_11 },
  { sanskrit: chapter12 as SanskritVerse[], explanations: CHAPTER_12 },
  { sanskrit: chapter13 as SanskritVerse[], explanations: CHAPTER_13 },
  { sanskrit: chapter14 as SanskritVerse[], explanations: CHAPTER_14 },
  { sanskrit: chapter15 as SanskritVerse[], explanations: CHAPTER_15 },
  { sanskrit: chapter16 as SanskritVerse[], explanations: CHAPTER_16 },
  { sanskrit: chapter17 as SanskritVerse[], explanations: CHAPTER_17 },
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

const TRANSLATIONS: Record<"en" | "hi", Record<number, Translation>[]> = {
  en: [CHAPTER_01_EN, CHAPTER_02_EN, CHAPTER_03_EN, CHAPTER_04_EN, CHAPTER_05_EN, CHAPTER_06_EN, CHAPTER_07_EN, CHAPTER_08_EN, CHAPTER_09_EN, CHAPTER_10_EN, CHAPTER_11_EN, CHAPTER_12_EN, CHAPTER_13_EN, CHAPTER_14_EN, CHAPTER_15_EN, CHAPTER_16_EN, CHAPTER_17_EN, CHAPTER_18_EN],
  hi: [CHAPTER_01_HI, CHAPTER_02_HI, CHAPTER_03_HI, CHAPTER_04_HI, CHAPTER_05_HI, CHAPTER_06_HI, CHAPTER_07_HI, CHAPTER_08_HI, CHAPTER_09_HI, CHAPTER_10_HI, CHAPTER_11_HI, CHAPTER_12_HI, CHAPTER_13_HI, CHAPTER_14_HI, CHAPTER_15_HI, CHAPTER_16_HI, CHAPTER_17_HI, CHAPTER_18_HI],
};

const LOCALIZED = new Map<Lang, { all: Shlok[]; byId: Map<string, Shlok> }>();

/** The shloks with meaning + lesson in `lang` (Hinglish is the base; a missing translation falls back to it). */
function localized(lang: Lang) {
  let entry = LOCALIZED.get(lang);
  if (!entry) {
    const all =
      lang === "hl"
        ? ALL
        : ALL.map((s) => {
            const t = TRANSLATIONS[lang][s.chapter - 1]?.[s.verse];
            return t ? { ...s, meaning: t.meaning, lesson: t.lesson } : s;
          });
    entry = { all, byId: new Map(all.map((s) => [s.id, s])) };
    LOCALIZED.set(lang, entry);
  }
  return entry;
}

/** Same verses, same order, in another language. */
function inLang(list: Shlok[], lang: Lang): Shlok[] {
  if (lang === "hl") return list;
  const { byId } = localized(lang);
  return list.map((s) => byId.get(s.id) ?? s);
}

export function getAllShloks(lang: Lang = DEFAULT_LANG): Shlok[] {
  return localized(lang).all;
}

export function getShlok(chapter: number, verse: number, lang: Lang = DEFAULT_LANG): Shlok | undefined {
  return localized(lang).byId.get(`${chapter}.${verse}`);
}

export function getShlokById(id: string, lang: Lang = DEFAULT_LANG): Shlok | undefined {
  return localized(lang).byId.get(id);
}

export function getChapterShloks(chapter: number, lang: Lang = DEFAULT_LANG): Shlok[] {
  return localized(lang).all.filter((s) => s.chapter === chapter);
}

export function getMoodShloks(mood: MoodId, lang: Lang = DEFAULT_LANG): Shlok[] {
  const list = ALL.filter((s) => s.moods?.includes(mood));
  // Famous verses first, then natural order.
  return inLang([...list.filter((s) => s.highlight), ...list.filter((s) => !s.highlight)], lang);
}

/** Chapters that have content in the app right now. */
export function getAvailableChapterNumbers(): number[] {
  return [...new Set(ALL.map((s) => s.chapter))];
}

/** A chapter in `lang`: `title` is the Devanagari name in Hindi and the Roman name otherwise. */
export interface LocalizedChapter extends Chapter {
  title: string;
}

export function getChapters(lang: Lang = DEFAULT_LANG): LocalizedChapter[] {
  return CHAPTERS.map((c) => ({
    ...c,
    title: lang === "hi" ? c.name : c.nameRoman,
    about: lang === "hl" ? c.about : CHAPTER_ABOUT[lang][c.number],
  }));
}

export function getChapter(n: number, lang: Lang = DEFAULT_LANG): LocalizedChapter | undefined {
  return getChapters(lang).find((c) => c.number === n);
}

export function getMoods(lang: Lang = DEFAULT_LANG): Mood[] {
  return lang === "hl" ? MOODS : MOODS.map((m) => ({ ...m, ...MOOD_TEXT[lang][m.id] }));
}

export function getMood(id: string, lang: Lang = DEFAULT_LANG): Mood | undefined {
  return getMoods(lang).find((m) => m.id === id);
}

/**
 * "For You" feed: famous verses spread evenly through the rest, so the very first swipes are the
 * strongest ones. The rest runs in Gita order, but verses that speak to a mood come first;
 * chapter 1's battlefield roll-call and other purely descriptive verses (no mood) come last.
 * Deterministic → static-renderable.
 */
export function getForYouFeed(lang: Lang = DEFAULT_LANG): Shlok[] {
  // 0 = speaks to a mood, 1 = chapter 1 (narrative), 2 = descriptive (no mood)
  const tier = (s: Shlok) => (s.chapter === 1 ? 1 : s.moods?.length ? 0 : 2);
  const byTier = (list: Shlok[]) => [0, 1, 2].flatMap((t) => list.filter((s) => tier(s) === t));

  const highlights = byTier(ALL.filter((s) => s.highlight));
  const rest = byTier(ALL.filter((s) => !s.highlight));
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
  return inLang(out, lang);
}

/**
 * What a page hands to <ShlokFeed>: every id in order, plus the first few shloks so the
 * opening cards render on the server. The rest load per adhyay in the browser.
 */
export function toFeed(shloks: Shlok[], initialCount = 3): { ids: string[]; initial: Shlok[] } {
  return { ids: shloks.map((s) => s.id), initial: shloks.slice(0, initialCount) };
}

/** Small cards for "Aaj ka shlok": the famous verses only, light enough to ship to the client. */
export interface DailyPick {
  id: string;
  chapter: number;
  verse: number;
  line: string;
  lesson: string;
}

export function getDailyPool(lang: Lang = DEFAULT_LANG): DailyPick[] {
  return localized(lang).all
    .filter((s) => s.highlight)
    .map((s) => ({ id: s.id, chapter: s.chapter, verse: s.verse, line: s.sanskrit[0], lesson: s.lesson }));
}

export function getNeighbours(s: Shlok, lang: Lang = DEFAULT_LANG): { prev?: Shlok; next?: Shlok } {
  const all = localized(lang).all;
  const i = all.findIndex((x) => x.id === s.id);
  return { prev: all[i - 1], next: all[i + 1] };
}
