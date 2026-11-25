/**
 * Shlok search: jump straight to a verse number ("2.47", "BG 18:66"), or match words
 * across the Hinglish meaning, the lesson and the transliteration. Pure functions, unit-tested.
 */

export interface SearchableShlok {
  id: string;
  chapter: number;
  verse: number;
  lesson: string;
  meaning: string;
  transliteration: string[];
  sanskrit: string[];
  highlight?: boolean;
}

/** Lowercase, strip accents (karmaṇy → karmany), keep Latin letters, digits and Devanagari. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ऀ-ॿ]+/g, " ")
    .trim();
}

/**
 * "2.47", "2 47", "2:47", "bg 2.47", "gita 18.66" → { chapter, verse } when it exists.
 * `verseCounts[chapter]` is the number of verses in that adhyay.
 */
export function parseVerseRef(query: string, verseCounts: Record<number, number>): { chapter: number; verse: number } | null {
  const m = query.trim().toLowerCase().match(/^(?:bg|gita|bhagavad\s*gita)?\s*(\d{1,2})\s*[.:\s,/-]\s*(\d{1,2})$/);
  if (!m) return null;
  const chapter = Number(m[1]);
  const verse = Number(m[2]);
  const count = verseCounts[chapter];
  return count && verse >= 1 && verse <= count ? { chapter, verse } : null;
}

/** Ranks shloks for a free-text query. Every word must match; falls back to "most words match". */
export function searchShloks<T extends SearchableShlok>(shloks: readonly T[], query: string, limit = 30): T[] {
  const words = [...new Set(normalize(query).split(" ").filter((w) => w.length >= 2))];
  if (words.length === 0) return [];

  const scored = shloks.map((s) => {
    const lesson = normalize(s.lesson);
    const meaning = normalize(s.meaning);
    const verse = normalize(`${s.transliteration.join(" ")} ${s.sanskrit.join(" ")}`);
    let score = 0;
    let matched = 0;
    for (const w of words) {
      const hit = (lesson.includes(w) ? 3 : 0) + (meaning.includes(w) ? 2 : 0) + (verse.includes(w) ? 1 : 0);
      if (hit) matched++;
      score += hit;
    }
    if (s.highlight) score += 0.5;
    return { s, score, matched };
  });

  const all = scored.filter((r) => r.matched === words.length);
  const pool = all.length ? all : scored.filter((r) => r.matched > 0 && r.matched >= Math.ceil(words.length / 2));
  return pool
    .sort((a, b) => b.matched - a.matched || b.score - a.score || a.s.chapter - b.s.chapter || a.s.verse - b.s.verse)
    .slice(0, limit)
    .map((r) => r.s);
}
