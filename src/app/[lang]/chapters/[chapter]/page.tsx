import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAvailableChapterNumbers, getChapter, getChapterShloks, toFeed } from "@/lib/gita";
import { fmt, localize, type Lang } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { ShlokFeed } from "@/components/feed/ShlokFeed";

export function generateStaticParams() {
  return getAvailableChapterNumbers().map((n) => ({ chapter: String(n) }));
}

function resolve(param: string, lang: Lang) {
  // Only plain chapter numbers ("2"), never "2.0" / "02" / "2e0": one URL per chapter.
  if (!/^[1-9]\d?$/.test(param)) return null;
  const n = Number(param);
  const chapter = getChapter(n, lang);
  const shloks = getChapterShloks(n, lang);
  return chapter && shloks.length ? { chapter, shloks } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/chapters/[chapter]">): Promise<Metadata> {
  const { lang, t } = await getI18n();
  const data = resolve((await params).chapter, lang);
  if (!data) return {};
  return {
    title: fmt(t.meta.chapter, { n: data.chapter.number, name: data.chapter.title }),
    description: data.chapter.about,
  };
}

export default async function ChapterFeedPage({ params }: PageProps<"/[lang]/chapters/[chapter]">) {
  const { lang, t } = await getI18n();
  const data = resolve((await params).chapter, lang);
  if (!data) notFound();
  const { chapter, shloks } = data;
  const { ids, initial } = toFeed(shloks);

  return (
    <ShlokFeed
      ids={ids}
      initial={initial}
      feedKey={`chapter:${chapter.number}`}
      title={fmt(t.feed.chapterTitle, { n: chapter.number, name: chapter.title })}
      subtitle={fmt(t.common.verses, { n: shloks.length })}
      backHref={localize(lang, "/chapters")}
    />
  );
}
