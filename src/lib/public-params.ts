/** "chapter-2" → 2 (only 1–18, written exactly so; one URL per page). */
export function parseChapterSlug(slug: string): number | null {
  const m = /^chapter-([1-9]|1[0-8])$/.exec(slug);
  return m ? Number(m[1]) : null;
}
/** "verse-47" → 47. */
export function parseVerseSlug(slug: string): number | null {
  const m = /^verse-([1-9]\d{0,2})$/.exec(slug);
  return m ? Number(m[1]) : null;
}
