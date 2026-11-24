import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MOODS } from "@/content/moods";
import { getMood, getMoodShloks } from "@/lib/gita";
import { ShlokFeed } from "@/components/feed/ShlokFeed";

export function generateStaticParams() {
  return MOODS.map((m) => ({ mood: m.id }));
}

export async function generateMetadata({ params }: PageProps<"/mood/[mood]">): Promise<Metadata> {
  const mood = getMood((await params).mood);
  if (!mood) return {};
  return { title: `${mood.label} — Gita ke shlok`, description: mood.tagline };
}

export default async function MoodFeedPage({ params }: PageProps<"/mood/[mood]">) {
  const mood = getMood((await params).mood);
  if (!mood) notFound();

  return (
    <ShlokFeed
      shloks={getMoodShloks(mood.id)}
      feedKey={`mood:${mood.id}`}
      title={`${mood.emoji} ${mood.label}`}
      subtitle={mood.tagline}
      backHref="/mood"
    />
  );
}
