import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, parseVerseRef, searchShloks, type SearchableShlok } from "../src/lib/search.ts";
import { sentenceContinuation } from "../src/lib/continuation.ts";

const COUNTS = { 2: 72, 18: 78 };

test("parseVerseRef understands the usual ways people write a verse number", () => {
  assert.deepEqual(parseVerseRef("2.47", COUNTS), { chapter: 2, verse: 47 });
  assert.deepEqual(parseVerseRef(" 2 47 ", COUNTS), { chapter: 2, verse: 47 });
  assert.deepEqual(parseVerseRef("BG 18:66", COUNTS), { chapter: 18, verse: 66 });
  assert.deepEqual(parseVerseRef("gita 18.66", COUNTS), { chapter: 18, verse: 66 });
  assert.equal(parseVerseRef("2.99", COUNTS), null, "verse out of range");
  assert.equal(parseVerseRef("5.1", COUNTS), null, "unknown chapter");
  assert.equal(parseVerseRef("karm 2", COUNTS), null);
});

test("normalize strips accents and punctuation", () => {
  assert.equal(normalize("Karmaṇy-evādhikāras te!"), "karmany evadhikaras te");
  assert.equal(normalize("कर्मण्येवाधिकारस्ते"), "कर्मण्येवाधिकारस्ते");
});

const S = (id: string, lesson: string, meaning: string, highlight = false): SearchableShlok => {
  const [chapter, verse] = id.split(".").map(Number);
  return { id, chapter, verse, lesson, meaning, transliteration: [], sanskrit: [], highlight };
};
const DATA = [
  S("2.47", "Mehnat tumhare haath mein hai, result nahi.", "Tumhara adhikaar sirf karm par hai.", true),
  S("2.63", "Gussa buddhi kha jaata hai.", "Krodh se moh paida hota hai.", true),
  S("3.8", "Kuch na karne se better hai kaam karna.", "Apna niyat karm karo."),
];

test("searchShloks ranks lesson matches first and needs every word", () => {
  assert.deepEqual(searchShloks(DATA, "gussa").map((s) => s.id), ["2.63"]);
  assert.deepEqual(searchShloks(DATA, "karm").map((s) => s.id), ["2.47", "3.8"]);
  assert.deepEqual(searchShloks(DATA, "mehnat result").map((s) => s.id), ["2.47"]);
  assert.deepEqual(searchShloks(DATA, "x"), [], "too short");
});

test("sentenceContinuation spots meanings that run across shloks", () => {
  assert.deepEqual(sentenceContinuation("Jo kisi se nafrat nahi karta..."), { fromPrevious: false, toNext: true });
  assert.deepEqual(sentenceContinuation("…jo hamesha santusht rehta hai."), { fromPrevious: true, toNext: false });
  assert.deepEqual(sentenceContinuation("— ahimsa, samta — yeh mujhse hi hain —"), { fromPrevious: true, toNext: true });
  assert.deepEqual(sentenceContinuation("Utho. Yeh kamzori tum nahi ho — tum isse bade ho."), { fromPrevious: false, toNext: false });
});
