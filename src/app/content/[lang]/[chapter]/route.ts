import { getAvailableChapterNumbers, getChapterShloks } from "@/lib/gita";
import { LANGS, isLang } from "@/i18n/config";

/**
 * One static JSON file per adhyay and language (/content/en/2 → all 72 shloks of chapter 2 in English),
 * prerendered at build. Feeds load these on demand instead of shipping all 701 shloks inside every page,
 * and the service worker keeps them for offline reading.
 */
export function generateStaticParams() {
  return LANGS.flatMap((lang) => getAvailableChapterNumbers().map((n) => ({ lang, chapter: String(n) })));
}

export async function GET(_request: Request, { params }: RouteContext<"/content/[lang]/[chapter]">) {
  const { lang, chapter } = await params;
  const shloks = isLang(lang) && /^\d{1,2}$/.test(chapter) ? getChapterShloks(Number(chapter), lang) : [];
  if (shloks.length === 0) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(shloks);
}
