import type { Metadata } from "next";
import Link from "next/link";
import { MOODS } from "@/content/moods";
import { getMoodShloks, moodPath } from "@/lib/gita";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Aaj kaisa feel ho raha hai?",
  description: "Stress, gussa, darr, dukh, motivation — apne mood ke hisaab se Bhagavad Gita ke shlok padho.",
};

export default function MoodPage() {
  return (
    <div className="h-full overflow-y-auto">
      <PageHeader title="Aaj kaisa feel ho raha hai?" subtitle="Mood chuno, Gita jawaab degi" />
      <ul className="grid grid-cols-2 gap-3 px-4 pb-8">
        {MOODS.map((m) => {
          const count = getMoodShloks(m.id).length;
          return (
            <li key={m.id}>
              <Link
                href={moodPath(m.id)}
                className="flex h-full flex-col gap-2 rounded-2xl bg-night-2 p-4 ring-1 ring-white/10 transition hover:ring-saffron/50 active:scale-[0.98]"
              >
                <span className="text-3xl" aria-hidden>
                  {m.emoji}
                </span>
                <span className="font-semibold leading-tight">{m.label}</span>
                <span className="text-xs text-cream/50">{count} shlok</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
