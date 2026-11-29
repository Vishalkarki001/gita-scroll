import ShlokImage from "@/app/[lang]/shlok/[chapter]/[verse]/opengraph-image";
import { getAllShloks } from "@/lib/gita";
import { parseChapterSlug, parseVerseSlug } from "@/lib/public-params";

/** Link preview for the public verse pages — the same card as the app's shlok pages. */
export const alt = "Bhagavad Gita verse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllShloks().map((s) => ({ chapter: `chapter-${s.chapter}`, verse: `verse-${s.verse}` }));
}

export default async function Image({ params }: { params: Promise<{ lang: string; chapter: string; verse: string }> }) {
  const { lang, chapter, verse } = await params;
  return ShlokImage({ params: Promise.resolve({ lang, chapter: String(parseChapterSlug(chapter) ?? 0), verse: String(parseVerseSlug(verse) ?? 0) }) });
}
