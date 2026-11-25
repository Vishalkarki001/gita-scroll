import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MOODS } from "@/content/moods";
import { getMood, getMoodShloks, toFeed } from "@/lib/gita";
import { fmt, localize } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { ShlokFeed } from "@/components/feed/ShlokFeed";

export function generateStaticParams() {
  return MOODS.map((m) => ({ mood: m.id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/mood/[mood]">): Promise<Metadata> {
  const { lang, t } = await getI18n();
  const mood = getMood((await params).mood, lang);
  if (!mood) return {};
  return { title: fmt(t.meta.moodFeed, { label: mood.label }), description: mood.tagline };
}

export default async function MoodFeedPage({ params }: PageProps<"/[lang]/mood/[mood]">) {
  const { lang } = await getI18n();
  const mood = getMood((await params).mood, lang);
  if (!mood) notFound();
  const { ids, initial } = toFeed(getMoodShloks(mood.id, lang));

  return (
    <ShlokFeed
      ids={ids}
      initial={initial}
      feedKey={`mood:${mood.id}`}
      title={mood.label}
      subtitle={mood.tagline}
      backHref={localize(lang, "/mood")}
    />
  );
}
