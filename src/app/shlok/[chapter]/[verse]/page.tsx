import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { chapterPath, getAllShloks, getChapter, getNeighbours, getShlok, SPEAKER_NAMES, shlokPath } from "@/lib/gita";
import { MOODS } from "@/content/moods";
import { moodPath } from "@/lib/paths";
import { toDeva } from "@/lib/devanagari";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShlokText } from "@/components/shlok/ShlokText";
import { ShlokActions } from "@/components/shlok/ShlokActions";
import { Frame, Ornament } from "@/components/ui/Brand";
import { MoodIcon } from "@/components/ui/MoodIcon";

export function generateStaticParams() {
  return getAllShloks().map((s) => ({ chapter: String(s.chapter), verse: String(s.verse) }));
}

async function load(params: PageProps<"/shlok/[chapter]/[verse]">["params"]) {
  const { chapter, verse } = await params;
  return getShlok(Number(chapter), Number(verse));
}

export async function generateMetadata({ params }: PageProps<"/shlok/[chapter]/[verse]">): Promise<Metadata> {
  const shlok = await load(params);
  if (!shlok) return {};
  return {
    title: `Bhagavad Gita ${shlok.id} — ${shlok.lesson}`,
    description: shlok.meaning,
    alternates: { canonical: shlokPath(shlok) },
    openGraph: { title: `Bhagavad Gita ${shlok.id}`, description: shlok.lesson, type: "article" },
  };
}

export default async function ShlokPage({ params }: PageProps<"/shlok/[chapter]/[verse]">) {
  const shlok = await load(params);
  if (!shlok) notFound();
  const chapter = getChapter(shlok.chapter);
  const { prev, next } = getNeighbours(shlok);
  const speakerName = SPEAKER_NAMES[shlok.speaker];
  const moods = MOODS.filter((m) => shlok.moods?.includes(m.id));

  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader
        kicker={`अध्याय ${toDeva(shlok.chapter)} · श्लोक ${toDeva(shlok.verse)}`}
        title={chapter?.nameRoman ?? `Adhyay ${shlok.chapter}`}
        backHref={chapterPath(shlok.chapter)}
      />

      <article className="pb-12">
        {/* The verse, framed like a manuscript page */}
        <section className="relative mx-4 mt-5 rounded-sm bg-surface px-6 py-10 shadow-[0_1px_0_var(--line),0_12px_30px_-18px_rgb(0_0_0/0.35)]">
          <Frame inset={8} />
          <p className="relative mb-5 text-center text-xs tracking-wide text-muted">
            {speakerName} uvācha
            {shlok.highlight && <span className="ml-2 text-gold">✦ Prasiddh</span>}
          </p>
          <ShlokText shlok={shlok} showTransliteration size="lg" className="relative" />
        </section>

        <div className="mt-6 px-5">
          <ShlokActions shlok={shlok} speakerName={speakerName} layout="row" showDetailsLink={false} />
        </div>

        <Ornament className="mx-auto mt-8 text-accent/70" />

        <section className="px-6 pt-6">
          <h2 className="eyebrow">Aaj ki life mein</h2>
          <p className="mt-2 font-display text-[1.75rem] leading-[1.15] text-balance">{shlok.lesson}</p>
        </section>

        <section className="px-6 pt-7">
          <h2 className="eyebrow">Matlab</h2>
          <p className="mt-2 text-[1.05rem] leading-relaxed first-letter:float-left first-letter:mr-1 first-letter:font-display first-letter:text-5xl first-letter:leading-[0.85] first-letter:text-accent">
            {shlok.meaning}
          </p>
        </section>

        {moods.length > 0 && (
          <section className="px-6 pt-8">
            <h2 className="eyebrow">Kab padhein</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {moods.map((m) => (
                <li key={m.id}>
                  <Link
                    href={moodPath(m.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-accent/50"
                  >
                    <MoodIcon mood={m.id} size={15} className="text-accent" /> {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label="Pichhla aur agla shlok" className="mx-5 mt-10 grid grid-cols-2 border-y border-line">
          {prev ? (
            <Link href={shlokPath(prev)} className="flex flex-col gap-0.5 py-4 pr-3 hover:text-accent">
              <span className="flex items-center gap-1 text-xs text-muted">
                <ArrowLeft size={13} aria-hidden /> Pichhla
              </span>
              <span className="font-display text-lg">{prev.id}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={shlokPath(next)} className="flex flex-col items-end gap-0.5 border-l border-line py-4 pl-3 hover:text-accent">
              <span className="flex items-center gap-1 text-xs text-muted">
                Agla <ArrowRight size={13} aria-hidden />
              </span>
              <span className="font-display text-lg">{next.id}</span>
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
