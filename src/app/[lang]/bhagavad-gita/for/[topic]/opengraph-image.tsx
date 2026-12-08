import { getMood, getMoodShloks } from "@/lib/gita";
import { SLUG_TO_MOOD, TOPIC_SLUGS } from "@/lib/paths";
import { ogCard, OG_SIZE } from "@/lib/og-card";
import type { MoodId } from "@/types/gita";

/** Link preview for a topic page ("Bhagavad Gita for Stress"). */
export const alt = "Bhagavad Gita verses for a feeling";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return Object.values(TOPIC_SLUGS).map((topic) => ({ topic }));
}

export default async function Image({ params }: { params: Promise<{ lang: string; topic: string }> }) {
  const id = SLUG_TO_MOOD[(await params).topic] ?? "shanti";
  const mood = getMood(id, "en");
  return ogCard({
    kicker: "Bhagavad Gita for",
    headline: mood ? mood.topic : "Peace of Mind",
    footer: `${getMoodShloks(id as MoodId, "en").length} verses with meaning`,
  });
}
