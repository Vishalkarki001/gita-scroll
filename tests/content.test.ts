import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Explanation } from "../src/types/gita.ts";
import { CHAPTERS as CHAPTER_LIST } from "../src/content/chapters.ts";

const MOOD_IDS = ["stress", "gussa", "darr", "dukh", "motivation", "confusion", "focus", "failure", "overthinking", "shanti"];

interface Verse {
  chapter: number;
  verse: number;
  speaker: string;
  sanskrit: string[];
  transliteration: string[];
}

/**
 * All 18 adhyay, with the verse count from chapters.ts. 701 in total: this dataset numbers
 * Arjun's opening question in chapter 13 as 13.1 (editions that skip it count 700).
 */
const CHAPTERS: { n: number; count: number; explanations: Record<number, Explanation> }[] = await Promise.all(
  CHAPTER_LIST.map(async (c) => {
    const pad = String(c.number).padStart(2, "0");
    const mod = await import(`../src/content/explanations/chapter-${pad}.ts`);
    return { n: c.number, count: c.verseCount, explanations: mod[`CHAPTER_${pad}`] as Record<number, Explanation> };
  }),
);

test("the whole Gita is here: 18 adhyay, 701 shlok (13.1 included)", () => {
  assert.equal(CHAPTERS.length, 18);
  assert.equal(
    CHAPTERS.reduce((sum, c) => sum + c.count, 0),
    701,
  );
});

function load(n: number): Verse[] {
  const file = new URL(`../src/content/sanskrit/chapter-${String(n).padStart(2, "0")}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, "utf8"));
}

for (const { n, count, explanations } of CHAPTERS) {
  const verses = load(n);

  test(`chapter ${n}: all ${count} verses, clean Sanskrit + transliteration`, () => {
    assert.equal(verses.length, count);
    verses.forEach((v, i) => {
      const id = `${n}.${v.verse}`;
      assert.equal(v.chapter, n);
      assert.equal(v.verse, i + 1, `${id} order`);
      assert.ok(v.sanskrit.length >= 2, `${id} sanskrit lines`);
      assert.ok(v.sanskrit.every(Boolean), `${id} has an empty line`);
      assert.ok(!/\d/.test(v.sanskrit.join("")), `${id} still has a verse-number marker`);
      assert.ok(!/उवाच/.test(v.sanskrit[0]), `${id} speaker tag left in text`);
      assert.ok(v.sanskrit.at(-1)!.endsWith("॥"), `${id} should end with ॥`);
      assert.equal(v.transliteration.length, v.sanskrit.length, `${id} transliteration lines`);
      assert.ok(!/uvācha$/.test(v.transliteration[0]), `${id} speaker left in transliteration`);
    });
  });

  test(`chapter ${n}: every verse has a Hinglish explanation, and nothing extra`, () => {
    const keys = Object.keys(explanations).map(Number).sort((a, b) => a - b);
    assert.deepEqual(keys, verses.map((v) => v.verse));
  });

  test(`chapter ${n}: lessons fit the reel card, moods are valid`, () => {
    const lessons = new Set<string>();
    for (const [verse, e] of Object.entries(explanations)) {
      assert.ok(e.lesson.length <= 90, `${n}.${verse} lesson is ${e.lesson.length} chars`);
      assert.ok(!lessons.has(e.lesson), `${n}.${verse} repeats a lesson`);
      lessons.add(e.lesson);
      assert.ok(e.meaning.length > 30, `${n}.${verse} meaning too short`);
      assert.ok(e.meaning.length <= 280, `${n}.${verse} meaning is ${e.meaning.length} chars`);
      for (const m of e.moods ?? []) assert.ok(MOOD_IDS.includes(m), `${n}.${verse} unknown mood ${m}`);
    }
  });
}

test("known speakers are correct", () => {
  const sp = (n: number, v: number) => load(n)[v - 1].speaker;
  assert.equal(sp(2, 1), "sanjay");
  assert.equal(sp(2, 4), "arjun");
  assert.equal(sp(2, 47), "krishna");
  assert.equal(sp(3, 1), "arjun");
  assert.equal(sp(3, 36), "arjun");
  assert.equal(sp(18, 66), "krishna");
  assert.equal(sp(18, 73), "arjun");
  assert.equal(sp(18, 74), "sanjay");
  assert.equal(sp(1, 1), "dhritarashtra");
  assert.equal(sp(1, 2), "sanjay");
  assert.equal(sp(1, 21), "arjun");
  assert.equal(sp(1, 24), "sanjay");
  assert.equal(sp(1, 28), "arjun");
  assert.equal(sp(1, 47), "sanjay");
  assert.equal(sp(6, 37), "arjun");
  assert.equal(sp(10, 12), "arjun");
  assert.equal(sp(11, 9), "sanjay");
  assert.equal(sp(11, 15), "arjun");
  assert.equal(sp(11, 32), "krishna");
  assert.equal(sp(11, 35), "sanjay");
  assert.equal(sp(11, 51), "arjun");
  assert.equal(sp(11, 52), "krishna");
});

test("source data fixes stay fixed (lines drifting across verses, missing ॐ, unsplit lines)", () => {
  assert.ok(load(1)[5].transliteration[0].startsWith("yudhāmanyu"));
  assert.ok(load(1)[20].transliteration[0].startsWith("hṛiṣhīkeśhaṁ"));
  assert.ok(load(1)[26].transliteration[0].startsWith("śhvaśhurān"));
  assert.ok(load(1)[27].transliteration[1].startsWith("dṛiṣhṭvemaṁ"));
  assert.ok(load(4)[29].transliteration[0].startsWith("apare"));
  assert.equal(load(5)[7].transliteration.length, 2);
  assert.ok(load(5)[8].transliteration[0].startsWith("pralapan"));
  assert.equal(load(11)[18].transliteration.length, 4);
  assert.ok(load(12)[2].transliteration[1].startsWith("sarvatra-gam"));
  assert.ok(load(17)[22].sanskrit[0].startsWith("ॐ"));
});

test("source data fixes stay fixed (18.66 split, 18.73 glued speaker, 18.36/37 transliteration)", () => {
  const c18 = load(18);
  assert.equal(c18[65].sanskrit.length, 2);
  assert.ok(c18[72].sanskrit[0].startsWith("नष्टो"));
  assert.equal(c18[35].transliteration.length, 2);
  assert.ok(c18[36].transliteration[0].startsWith("yat tad agre"));
});

test("every mood has enough shloks across all chapters", () => {
  const counts = Object.fromEntries(MOOD_IDS.map((m) => [m, 0]));
  for (const { explanations } of CHAPTERS) {
    for (const e of Object.values(explanations)) for (const m of e.moods ?? []) counts[m]++;
  }
  for (const [m, c] of Object.entries(counts)) assert.ok(c >= 8, `mood ${m} has only ${c} shloks`);
});

// ---------- English + Hindi translations ----------
const RUN_ON_START = /^\s*(?:…|\.\.\.|—|–)/;
const RUN_ON_END = /(?:…|\.\.\.|—|–)\s*$/;

for (const lang of ["en", "hi"] as const) {
  test(`${lang}: every verse of all 18 adhyay is translated, fits the card and keeps run-on markers`, async () => {
    for (const { n, explanations } of CHAPTERS) {
      const pad = String(n).padStart(2, "0");
      const mod = await import(`../src/content/translations/${lang}/chapter-${pad}.ts`);
      const tr = mod[`CHAPTER_${pad}_${lang.toUpperCase()}`] as Record<number, { meaning: string; lesson: string }>;
      assert.ok(tr, `chapter ${n} ${lang} export missing`);
      assert.deepEqual(Object.keys(tr).map(Number).sort((a, b) => a - b), Object.keys(explanations).map(Number).sort((a, b) => a - b), `chapter ${n} ${lang} verses`);
      for (const [verse, t] of Object.entries(tr)) {
        const id = `${n}.${verse} ${lang}`;
        const base = explanations[Number(verse)];
        assert.ok(t.lesson.length <= 90, `${id} lesson is ${t.lesson.length} chars`);
        assert.ok(t.meaning.length > 30, `${id} meaning too short`);
        assert.equal(RUN_ON_START.test(t.meaning), RUN_ON_START.test(base.meaning), `${id} run-on start marker`);
        assert.equal(RUN_ON_END.test(t.meaning), RUN_ON_END.test(base.meaning), `${id} run-on end marker`);
        if (lang === "hi") assert.ok(/[ऀ-ॿ]/.test(t.meaning), `${id} should be Devanagari`);
        if (lang === "en") assert.ok(!/[ऀ-ॿ]/.test(t.meaning + t.lesson), `${id} has Devanagari`);
      }
    }
  });
}

test("the proxy's verse counts (public library 404s) match the content", async () => {
  const { LIBRARY_VERSE_COUNTS, isKnownLibraryPath } = await import("../src/lib/auth-routes.ts");
  assert.deepEqual([...LIBRARY_VERSE_COUNTS], CHAPTER_LIST.map((c) => c.verseCount));
  assert.ok(isKnownLibraryPath("/bhagavad-gita/chapter-2/verse-72"));
  assert.ok(!isKnownLibraryPath("/bhagavad-gita/chapter-2/verse-73"));
  assert.ok(!isKnownLibraryPath("/bhagavad-gita/chapter-19"));
  assert.ok(!isKnownLibraryPath("/bhagavad-gita/chapter-2.0"));
  assert.ok(isKnownLibraryPath("/bhagavad-gita/for/anger"));
  assert.ok(!isKnownLibraryPath("/bhagavad-gita/for/gussa"));
  // link-preview images of the library pages
  assert.ok(isKnownLibraryPath("/bhagavad-gita/chapter-2/opengraph-image"));
  assert.ok(isKnownLibraryPath("/bhagavad-gita/opengraph-image"));
  assert.ok(isKnownLibraryPath("/bhagavad-gita/for/anger/opengraph-image-1x9k"));
  assert.ok(!isKnownLibraryPath("/bhagavad-gita/for/gussa/opengraph-image"));
  assert.ok(!isKnownLibraryPath("/bhagavad-gita/for/anger/extra"));
});

test("fitTitle picks the most descriptive title that fits a search result", async () => {
  const { fitTitle, TITLE_MAX } = await import("../src/lib/seo-title.ts");
  assert.equal(fitTitle("x".repeat(TITLE_MAX + 1), "short one", "s"), "short one");
  assert.equal(fitTitle("fits", "also"), "fits");
  assert.equal(fitTitle("x".repeat(80), "y".repeat(70)), "y".repeat(70));
});
