import type { Metadata } from "next";
import { alternates } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAllShloks, getChapter, getMoods, getNeighbours, getShlok, speakerName } from "@/lib/gita";
import { chapterPath, moodPath, shlokPath } from "@/lib/paths";
import { fmt, type Lang } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { num } from "@/lib/devanagari";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShlokText } from "@/components/shlok/ShlokText";
import { ShlokActions } from "@/components/shlok/ShlokActions";
import { ContinuationNote } from "@/components/shlok/ContinuationNote";
import { Frame, Ornament } from "@/components/ui/Brand";
import { MoodIcon } from "@/components/ui/MoodIcon";

export function generateStaticParams() {
  return getAllShloks().map((s) => ({ chapter: String(s.chapter), verse: String(s.verse) }));
}

async function load(params: PageProps<"/[lang]/shlok/[chapter]/[verse]">["params"], lang: Lang) {
  const { chapter, verse } = await params;
  // Only plain numbers ("2/47"), never "2.0/47" or "2/047": one URL per shlok.
  if (!/^[1-9]\d?$/.test(chapter) || !/^[1-9]\d{0,2}$/.test(verse)) return undefined;
  return getShlok(Number(chapter), Number(verse), lang);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/shlok/[chapter]/[verse]">): Promise<Metadata> {
  const { lang, t } = await getI18n();
  const shlok = await load(params, lang);
  if (!shlok) return {};
  return {
    title: fmt(t.meta.shlok, { id: shlok.id, lesson: shlok.lesson }),
    description: shlok.meaning,
    // Members-only copy of the public verse page: search engines index the public one.
    alternates: alternates(lang, `/bhagavad-gita/chapter-${shlok.chapter}/verse-${shlok.verse}`),
    openGraph: { title: `Bhagavad Gita ${shlok.id}`, description: shlok.lesson, type: "article" },
  };
}

export default async function ShlokPage({ params }: PageProps<"/[lang]/shlok/[chapter]/[verse]">) {
  const { lang, t } = await getI18n();
  const shlok = await load(params, lang);
  if (!shlok) notFound();
  const chapter = getChapter(shlok.chapter, lang);
  const { prev, next } = getNeighbours(shlok, lang);
  const speaker = speakerName(shlok.speaker, lang);
  const moods = getMoods(lang).filter((m) => shlok.moods?.includes(m.id));

  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader
        kicker={fmt(t.common.verseRef, { c: num(lang, shlok.chapter), v: num(lang, shlok.verse) })}
        title={chapter?.title ?? fmt(t.chapters.srChapter, { n: shlok.chapter })}
        backHref={chapterPath(shlok.chapter, lang)}
      />

      <article className="mx-auto w-full max-w-2xl pb-12 md:px-3">
        {/* The verse, framed like a manuscript page */}
        <section className="relative mx-4 mt-5 rounded-sm bg-surface px-6 py-10 shadow-[0_1px_0_var(--line),0_12px_30px_-18px_rgb(0_0_0/0.35)]">
          <Frame inset={8} />
          <p className="relative mb-5 text-center text-xs tracking-wide text-muted">
            {fmt(t.common.uvacha, { name: speaker })}
            {shlok.highlight && <span className="ml-2 text-gold">{t.common.famous}</span>}
          </p>
          <ShlokText shlok={shlok} showTransliteration size="lg" className="relative" />
        </section>

        <div className="mt-6 px-5">
          <ShlokActions shlok={shlok} speakerName={speaker} layout="row" showDetailsLink={false} />
        </div>

        <Ornament className="mx-auto mt-8 text-accent/70" />

        <section className="px-6 pt-6">
          <h2 className="eyebrow">{t.common.lessonLabel}</h2>
          <p className="mt-2 font-display text-[1.75rem] leading-[1.15] text-balance">{shlok.lesson}</p>
        </section>

        <section className="px-6 pt-7">
          <h2 className="eyebrow">{t.common.meaningLabel}</h2>
          <ContinuationNote shlok={shlok} side="start" className="mt-2" />
          <p className="mt-2 text-[1.05rem] leading-relaxed first-letter:float-left first-letter:mr-1 first-letter:font-display first-letter:text-5xl first-letter:leading-[0.85] first-letter:text-accent">
            {shlok.meaning}
          </p>
          <ContinuationNote shlok={shlok} side="end" className="mt-2 clear-both" />
        </section>

        {moods.length > 0 && (
          <section className="px-6 pt-8">
            <h2 className="eyebrow">{t.common.whenToRead}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {moods.map((m) => (
                <li key={m.id}>
                  <Link
                    href={moodPath(m.id, lang)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-accent/50"
                  >
                    <MoodIcon mood={m.id} size={15} className="text-accent" /> {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label={t.common.prevNext} className="mx-5 mt-10 grid grid-cols-2 border-y border-line">
          {prev ? (
            <Link href={shlokPath(prev, lang)} className="flex flex-col gap-0.5 py-4 pr-3 hover:text-accent">
              <span className="flex items-center gap-1 text-xs text-muted">
                <ArrowLeft size={13} aria-hidden /> {t.common.prev}
              </span>
              <span className="font-display text-lg">{prev.id}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={shlokPath(next, lang)} className="flex flex-col items-end gap-0.5 border-l border-line py-4 pl-3 hover:text-accent">
              <span className="flex items-center gap-1 text-xs text-muted">
                {t.common.next} <ArrowRight size={13} aria-hidden />
              </span>
              <span className="font-display text-lg">{next.id}</span>
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
