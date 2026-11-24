import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { chapterPath, getAllShloks, getChapter, getNeighbours, getShlok, SPEAKER_NAMES, shlokPath } from "@/lib/gita";
import { MOODS } from "@/content/moods";
import { moodPath } from "@/lib/paths";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShlokText } from "@/components/shlok/ShlokText";
import { ShlokActions } from "@/components/shlok/ShlokActions";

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
    <div className="h-full overflow-y-auto">
      <PageHeader
        title={`Shlok ${shlok.id}`}
        subtitle={chapter ? `Adhyay ${chapter.number} · ${chapter.nameRoman}` : undefined}
        backHref={chapterPath(shlok.chapter)}
      />

      <article className="px-5 pb-10">
        <section className="card-glow rounded-3xl px-5 py-8 ring-1 ring-white/10">
          <p className="mb-5 text-center text-xs font-medium text-cream/60">{speakerName} uvacha</p>
          <ShlokText shlok={shlok} showTransliteration size="lg" />
        </section>

        <div className="mt-6">
          <ShlokActions shlok={shlok} speakerName={speakerName} layout="row" showDetailsLink={false} />
        </div>

        <section className="mt-8 rounded-2xl bg-saffron/10 p-5 ring-1 ring-saffron/25">
          <h2 className="text-xs font-semibold tracking-wider text-saffron uppercase">Aaj ki life mein</h2>
          <p className="mt-2 text-lg font-semibold leading-snug">{shlok.lesson}</p>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-semibold tracking-wider text-cream/50 uppercase">Matlab</h2>
          <p className="mt-2 leading-relaxed text-cream/90">{shlok.meaning}</p>
        </section>

        {moods.length > 0 && (
          <section className="mt-6">
            <h2 className="text-xs font-semibold tracking-wider text-cream/50 uppercase">Kab padhein</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {moods.map((m) => (
                <li key={m.id}>
                  <Link href={moodPath(m.id)} className="inline-flex items-center gap-1 rounded-full bg-white/8 px-3 py-1.5 text-sm ring-1 ring-white/10 hover:ring-saffron/50">
                    <span aria-hidden>{m.emoji}</span> {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label="Shlok navigation" className="mt-10 grid grid-cols-2 gap-3">
          {prev ? (
            <Link href={shlokPath(prev)} className="flex items-center gap-1 rounded-2xl bg-night-2 p-4 text-sm ring-1 ring-white/10">
              <ChevronLeft size={18} aria-hidden /> Shlok {prev.id}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={shlokPath(next)} className="flex items-center justify-end gap-1 rounded-2xl bg-night-2 p-4 text-sm ring-1 ring-white/10">
              Shlok {next.id} <ChevronRight size={18} aria-hidden />
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
