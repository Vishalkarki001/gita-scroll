import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAvailableChapterNumbers, getChapter, getChapterShloks } from "@/lib/gita";
import { ShlokFeed } from "@/components/feed/ShlokFeed";

export function generateStaticParams() {
  return getAvailableChapterNumbers().map((n) => ({ chapter: String(n) }));
}

function resolve(param: string) {
  const n = Number(param);
  const chapter = getChapter(n);
  const shloks = getChapterShloks(n);
  return chapter && shloks.length ? { chapter, shloks } : null;
}

export async function generateMetadata({ params }: PageProps<"/chapters/[chapter]">): Promise<Metadata> {
  const data = resolve((await params).chapter);
  if (!data) return {};
  return {
    title: `Adhyay ${data.chapter.number}: ${data.chapter.nameRoman}`,
    description: data.chapter.about,
  };
}

export default async function ChapterFeedPage({ params }: PageProps<"/chapters/[chapter]">) {
  const data = resolve((await params).chapter);
  if (!data) notFound();
  const { chapter, shloks } = data;

  return (
    <ShlokFeed
      shloks={shloks}
      feedKey={`chapter:${chapter.number}`}
      title={`Adhyay ${chapter.number} · ${chapter.nameRoman}`}
      subtitle={`${shloks.length} shlok`}
      backHref="/chapters"
    />
  );
}
