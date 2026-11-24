import type { Metadata } from "next";
import Link from "next/link";
import { CHAPTERS } from "@/content/chapters";
import { chapterPath, getAvailableChapterNumbers } from "@/lib/gita";
import { toDeva } from "@/lib/devanagari";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChapterProgress } from "@/components/layout/ChapterProgress";

export const metadata: Metadata = {
  title: "18 Adhyay",
  description: "Bhagavad Gita ke saare 18 adhyay — ek ek karke, reels ki tarah padho.",
};

export default function ChaptersPage() {
  const available = new Set(getAvailableChapterNumbers());
  const liveCount = available.size;

  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker="अनुक्रमणिका" title="Atharah Adhyay" subtitle={`${liveCount} adhyay padhne ke liye taiyaar · baaki jald`} />

      <ol className="px-5 pb-10">
        {CHAPTERS.map((c) => {
          const open = available.has(c.number);
          const body = (
            <>
              <span
                aria-hidden
                className={`w-12 shrink-0 pt-1 text-center font-sanskrit text-[2.3rem] leading-none ${open ? "text-accent" : "text-faint/70"}`}
              >
                {toDeva(c.number)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={`truncate font-display text-[1.15rem] leading-tight ${open ? "" : "text-muted"}`}>
                    <span className="sr-only">Adhyay {c.number}: </span>
                    {c.nameRoman}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-faint">{c.verseCount} shlok</span>
                </span>
                <span lang="sa" className="font-sanskrit block text-sm text-muted">
                  {c.name}
                </span>
                <span className={`mt-1.5 line-clamp-2 block text-sm leading-snug ${open ? "text-ink/80" : "text-faint"}`}>{c.about}</span>
                {open ? (
                  <ChapterProgress chapter={c.number} total={c.verseCount} />
                ) : (
                  <span className="mt-2 inline-block rounded-full border border-dashed border-line px-2.5 py-0.5 text-[11px] font-medium text-faint">
                    Jald aa raha hai
                  </span>
                )}
              </span>
            </>
          );
          return (
            <li key={c.number} className="border-b border-line">
              {open ? (
                <Link href={chapterPath(c.number)} className="group flex gap-3 py-5 transition-colors hover:bg-surface/60">
                  {body}
                </Link>
              ) : (
                <div className="flex gap-3 py-5" aria-disabled>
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
