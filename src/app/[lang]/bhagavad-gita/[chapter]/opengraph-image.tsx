import { getChapter, getChapterShloks, getChapters } from "@/lib/gita";
import { parseChapterSlug } from "@/lib/public-params";
import { ogCard, OG_SIZE } from "@/lib/og-card";

/** Link preview for a chapter page: its number, name and verse count. */
export const alt = "Bhagavad Gita chapter";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getChapters().map((c) => ({ chapter: `chapter-${c.number}` }));
}

export default async function Image({ params }: { params: Promise<{ lang: string; chapter: string }> }) {
  const n = parseChapterSlug((await params).chapter) ?? 1;
  const c = getChapter(n, "en");
  return ogCard({
    kicker: `Bhagavad Gita · chapter ${n}`,
    headline: c ? c.title : "Bhagavad Gita",
    footer: `All ${getChapterShloks(n, "en").length} verses with meaning`,
  });
}
