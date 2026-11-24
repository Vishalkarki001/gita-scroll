import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Explanation } from "../src/types/gita.ts";
import { CHAPTER_02 } from "../src/content/explanations/chapter-02.ts";
import { CHAPTER_03 } from "../src/content/explanations/chapter-03.ts";
import { CHAPTER_18 } from "../src/content/explanations/chapter-18.ts";

const MOOD_IDS = ["stress", "gussa", "darr", "dukh", "motivation", "confusion", "focus", "failure", "overthinking", "shanti"];

interface Verse {
  chapter: number;
  verse: number;
  speaker: string;
  sanskrit: string[];
  transliteration: string[];
}

const CHAPTERS: { n: number; count: number; explanations: Record<number, Explanation> }[] = [
  { n: 2, count: 72, explanations: CHAPTER_02 },
  { n: 3, count: 43, explanations: CHAPTER_03 },
  { n: 18, count: 78, explanations: CHAPTER_18 },
];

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
    for (const [verse, e] of Object.entries(explanations)) {
      assert.ok(e.lesson.length <= 90, `${n}.${verse} lesson is ${e.lesson.length} chars`);
      assert.ok(e.meaning.length > 30, `${n}.${verse} meaning too short`);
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
