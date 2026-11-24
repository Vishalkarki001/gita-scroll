#!/usr/bin/env node
/**
 * Imports the original Sanskrit text + transliteration of the Bhagavad Gita
 * from the public-domain (Unlicense) dataset at https://github.com/gita/gita
 * and writes one clean JSON file per chapter into src/content/sanskrit/.
 *
 * Only the Sanskrit text and its transliteration are imported. All Hinglish
 * explanations in this app are written by us (src/content/explanations/), so
 * no copyrighted translation is copied.
 *
 * Usage:
 *   curl -sSL -o /some/dir/verse.json https://raw.githubusercontent.com/gita/gita/main/data/verse.json
 *   node scripts/import-sanskrit.mjs /some/dir/verse.json 2        # chapter 2
 *   node scripts/import-sanskrit.mjs /some/dir/verse.json 2 3 12   # several chapters
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [, , sourcePath, ...chapterArgs] = process.argv;
if (!sourcePath || chapterArgs.length === 0) {
  console.error("Usage: node scripts/import-sanskrit.mjs <verse.json> <chapter...>");
  process.exit(1);
}

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "sanskrit");

/** Devanagari speaker line → our speaker id */
const SPEAKERS = [
  { match: /^श्री\s*भगवानुवाच|^श्रीभगवानुवाच/, id: "krishna" },
  { match: /^अर्जुन\s*उवाच/, id: "arjun" },
  { match: /^सञ्जय\s*उवाच|^संजय\s*उवाच/, id: "sanjay" },
  { match: /^धृतराष्ट्र\s*उवाच/, id: "dhritarashtra" },
];

const TRANSLIT_SPEAKER = /^(śhrī[\s-]bhagavān uvācha|arjuna uvācha|sañjaya uvācha|dhṛitarāśhtra uvācha)\s*$/i;

/**
 * Known errors in the source transliteration, fixed explicitly (checked by hand
 * against the Devanagari text). Keyed by "chapter.verse".
 */
const TRANSLIT_FIXES = {
  "2.42": (t) => t.slice(0, 2), // source also contains 2.43
  "18.36": (t) => t.slice(0, 2), // source also contains 18.37
  "18.37": () => [
    "yat tad agre viṣham iva pariṇāme ’mṛitopamam",
    "tat sukhaṁ sāttvikaṁ proktam ātma-buddhi-prasāda-jam",
  ],
};

function clean(lines) {
  return lines.map((l) => l.trim()).filter(Boolean);
}

/** @param {{ text: string, transliteration: string, chapter_number: number, verse_number: number }} v */
function parseVerse(v) {
  let lines = clean(v.text.split("\n"));
  let speaker = null;
  const found = SPEAKERS.find((s) => s.match.test(lines[0]));
  if (found) {
    speaker = found.id;
    // The speaker tag is sometimes glued to the verse ("अर्जुन उवाचनष्टो…") — strip only the tag.
    const rest = lines[0].replace(found.match, "").trim();
    lines = rest ? [rest, ...lines.slice(1)] : lines.slice(1);
  }
  // Some source verses have both halves on one line ("…व्रज।अहं…") — split after a mid-line danda.
  lines = lines.flatMap((l) => l.replace(/।(?!।)(?=\s*[^\s।\d])/gu, "।\n").split("\n")).map((l) => l.trim());
  // Strip the trailing verse marker ("।।2.47।।", "।।18.78।", "॥ 3.1 ॥") and end with a double danda.
  lines = lines.map((l) => l.replace(/\s*[।॥]{1,2}\s*[\d.\s—-]+\s*[।॥]{0,2}\s*$/u, " ॥"));

  let translit = clean(v.transliteration.split("\n"));
  if (translit.length && TRANSLIT_SPEAKER.test(translit[0])) translit = translit.slice(1);
  translit = translit.map((l) => l.replace(/\s+/g, " "));
  const fix = TRANSLIT_FIXES[`${v.chapter_number}.${v.verse_number}`];
  if (fix) translit = fix(translit);
  // Some verses are split into quarter-lines — join them in pairs to match the Sanskrit lines.
  if (translit.length === lines.length * 2) {
    translit = lines.map((_, i) => `${translit[i * 2]} ${translit[i * 2 + 1]}`);
  }

  return {
    chapter: v.chapter_number,
    verse: v.verse_number,
    speaker,
    sanskrit: lines,
    transliteration: translit,
  };
}

const data = JSON.parse(readFileSync(sourcePath, "utf8"));
mkdirSync(OUT_DIR, { recursive: true });

for (const arg of chapterArgs) {
  const chapter = Number(arg);
  const verses = data
    .filter((v) => v.chapter_number === chapter)
    .sort((a, b) => a.verse_number - b.verse_number)
    .map(parseVerse);

  // Carry the speaker forward: a verse without "X uvacha" is spoken by the previous speaker.
  let current = chapter === 1 ? "dhritarashtra" : "sanjay";
  for (const v of verses) {
    if (v.speaker) current = v.speaker;
    else v.speaker = current;
  }

  const file = join(OUT_DIR, `chapter-${String(chapter).padStart(2, "0")}.json`);
  writeFileSync(file, JSON.stringify(verses, null, 2) + "\n");
  console.log(`Chapter ${chapter}: ${verses.length} verses → ${file}`);
}
