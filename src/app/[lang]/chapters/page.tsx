import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getAllShloks, getAvailableChapterNumbers, getChapters } from "@/lib/gita";
import { chapterPath } from "@/lib/paths";
import { num } from "@/lib/devanagari";
import { fmt, localize } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChapterProgress } from "@/components/layout/ChapterProgress";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.chapters, description: t.meta.chaptersDescription };
}

export default async function ChaptersPage() {
  const { lang, t } = await getI18n();
  const chapters = getChapters(lang);
  const available = new Set(getAvailableChapterNumbers());
  const liveCount = available.size;
  const subtitle =
    liveCount === chapters.length
      ? fmt(t.chapters.subtitleAll, { c: chapters.length, n: getAllShloks().length })
      : fmt(t.chapters.subtitleSome, { c: liveCount });

  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader
        kicker={t.kicker.chapters}
        title={t.chapters.title}
        subtitle={subtitle}
        width="wide"
        action={
          <Link href={localize(lang, "/search")} aria-label={t.common.search} className="rounded-full p-2 hover:bg-surface-2">
            <Search size={19} aria-hidden />
          </Link>
        }
      />

      <ol className="mx-auto w-full max-w-5xl px-5 pb-10 md:grid md:grid-cols-2 md:gap-x-10 md:px-8">
        {chapters.map((c) => {
          const open = available.has(c.number);
          const body = (
            <>
              <span
                aria-hidden
                className={`w-12 shrink-0 pt-1 text-center font-sanskrit text-[2.3rem] leading-none ${open ? "text-accent" : "text-faint/70"}`}
              >
                {num(lang, c.number)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={`truncate font-display text-[1.15rem] leading-tight ${open ? "" : "text-muted"}`}>
                    <span className="sr-only">{fmt(t.chapters.srChapter, { n: c.number })}</span>
                    {c.title}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-faint">{fmt(t.common.verses, { n: c.verseCount })}</span>
                </span>
                {lang !== "hi" && (
                  <span lang="sa" className="font-sanskrit block text-sm text-muted">
                    {c.name}
                  </span>
                )}
                {lang === "hi" && <span className="block text-sm text-muted">{c.nameRoman}</span>}
                <span className={`mt-1.5 line-clamp-2 block text-sm leading-snug ${open ? "text-ink/80" : "text-faint"}`}>{c.about}</span>
                {open ? (
                  <ChapterProgress chapter={c.number} total={c.verseCount} />
                ) : (
                  <span className="mt-2 inline-block rounded-full border border-dashed border-line px-2.5 py-0.5 text-[11px] font-medium text-faint">
                    {t.chapters.comingSoon}
                  </span>
                )}
              </span>
            </>
          );
          return (
            <li key={c.number} className="border-b border-line">
              {open ? (
                <Link href={chapterPath(c.number, lang)} className="group -mx-2 flex h-full gap-3 rounded-lg px-2 py-5 transition-colors hover:bg-surface/60">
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
