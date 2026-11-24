import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { CHAPTERS } from "@/content/chapters";
import { chapterPath, getAvailableChapterNumbers } from "@/lib/gita";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChapterProgress } from "@/components/layout/ChapterProgress";

export const metadata: Metadata = {
  title: "18 Adhyay",
  description: "Bhagavad Gita ke saare 18 adhyay — ek ek karke, reels ki tarah padho.",
};

export default function ChaptersPage() {
  const available = new Set(getAvailableChapterNumbers());

  return (
    <div className="h-full overflow-y-auto">
      <PageHeader title="18 Adhyay" subtitle="Gita ki poori yatra" />
      <ol className="space-y-3 px-4 pb-8">
        {CHAPTERS.map((c) => {
          const open = available.has(c.number);
          const body = (
            <>
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl text-sm font-bold ${
                  open ? "bg-saffron text-night" : "bg-white/8 text-cream/40"
                }`}
              >
                {c.number}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-semibold">{c.nameRoman}</span>
                  <span className="shrink-0 text-xs text-cream/45">{c.verseCount} shlok</span>
                </span>
                <span lang="sa" className="sanskrit block text-sm text-saffron/80">
                  {c.name}
                </span>
                <span className="mt-1 line-clamp-2 block text-xs text-cream/60">{c.about}</span>
                {open ? (
                  <ChapterProgress chapter={c.number} total={c.verseCount} />
                ) : (
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-cream/40">
                    <Lock size={12} aria-hidden /> Jald aa raha hai
                  </span>
                )}
              </span>
            </>
          );
          return (
            <li key={c.number}>
              {open ? (
                <Link
                  href={chapterPath(c.number)}
                  className="flex gap-3 rounded-2xl bg-night-2 p-4 ring-1 ring-saffron/30 transition hover:ring-saffron/60"
                >
                  {body}
                </Link>
              ) : (
                <div className="flex gap-3 rounded-2xl bg-night-2/60 p-4 ring-1 ring-white/5" aria-disabled>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
