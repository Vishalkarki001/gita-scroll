import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAllShloks, getChapter, getMoods, getNeighbours, getShlok, speakerName } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaTopicPath, gitaVersePath } from "@/lib/paths";
import { parseChapterSlug, parseVerseSlug } from "@/lib/public-params";
import { absolute, alternates, capitalize, clip, firstWords, plainLatin } from "@/lib/seo";
import { fmt, localize, type Lang } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { num } from "@/lib/devanagari";
import { ShlokText } from "@/components/shlok/ShlokText";
import { Frame, Ornament } from "@/components/ui/Brand";
import { MoodIcon } from "@/components/ui/MoodIcon";
import { PublicShell } from "@/components/public/PublicShell";
import { AccountCta } from "@/components/public/AccountCta";
import { JsonLd } from "@/components/public/JsonLd";

export function generateStaticParams() {
  return getAllShloks().map((s) => ({ chapter: `chapter-${s.chapter}`, verse: `verse-${s.verse}` }));
}

async function load(params: PageProps<"/[lang]/bhagavad-gita/[chapter]/[verse]">["params"], lang: Lang) {
  const { chapter, verse } = await params;
  const c = parseChapterSlug(chapter);
  const v = parseVerseSlug(verse);
  return c && v ? getShlok(c, v, lang) : undefined;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/bhagavad-gita/[chapter]/[verse]">): Promise<Metadata> {
  const { lang, t } = await getI18n();
  const s = await load(params, lang);
  if (!s) return {};
  // English titles carry the opening words as people type them ("Karmany-evadhikaras te ma phaleshu");
  // Hindi titles carry the Devanagari opening.
  const start = lang === "hi" ? firstWords(s.sanskrit[0], 3) : capitalize(plainLatin(firstWords(s.transliteration[0], 4)));
  const title = fmt(t.pub.verseMetaTitle, { id: s.id, start });
  const path = `/bhagavad-gita/chapter-${s.chapter}/verse-${s.verse}`;
  return {
    title: { absolute: title },
    description: clip(`${s.lesson} ${s.meaning}`),
    alternates: alternates(lang, path),
    openGraph: { title, description: s.lesson, type: "article", url: localize(lang, path) },
  };
}

export default async function PublicVersePage({ params }: PageProps<"/[lang]/bhagavad-gita/[chapter]/[verse]">) {
  const { lang, t } = await getI18n();
  const s = await load(params, lang);
  if (!s) notFound();
  const p = t.pub;
  const chapter = getChapter(s.chapter, lang)!;
  const { prev, next } = getNeighbours(s, lang);
  const speaker = speakerName(s.speaker, lang);
  const moods = getMoods(lang).filter((m) => s.moods?.includes(m.id));
  const url = absolute(gitaVersePath(s, lang));
  const h1 = fmt(p.verseH1, { c: num(lang, s.chapter), v: num(lang, s.verse) });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: p.home, item: absolute(localize(lang, "/")) },
          { "@type": "ListItem", position: 2, name: p.gita, item: absolute(gitaHubPath(lang)) },
          { "@type": "ListItem", position: 3, name: fmt(p.chapterLabel, { n: s.chapter }), item: absolute(gitaChapterPath(s.chapter, lang)) },
          { "@type": "ListItem", position: 4, name: `${s.chapter}.${s.verse}`, item: url },
        ],
      },
      {
        "@type": "CreativeWork",
        name: `Bhagavad Gita ${s.id}`,
        headline: fmt(p.meaningHeading, { id: s.id }),
        url,
        inLanguage: lang === "hi" ? "hi" : "en",
        text: s.sanskrit.join(" "),
        abstract: s.meaning,
        about: s.lesson,
        isPartOf: { "@type": "Book", name: "Bhagavad Gita", url: absolute(gitaHubPath(lang)) },
        publisher: { "@type": "Organization", name: "Gita Scroll" },
      },
    ],
  };

  return (
    <PublicShell>
      <JsonLd data={jsonLd} />
      <article className="mx-auto max-w-3xl px-4 pt-6 pb-4 md:px-6">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href={gitaHubPath(lang)} className="hover:text-accent">{p.gita}</Link>
          <span className="mx-1.5 text-faint">/</span>
          <Link href={gitaChapterPath(s.chapter, lang)} className="hover:text-accent">
            {fmt(p.chapterLabel, { n: num(lang, s.chapter) })} · {chapter.title}
          </Link>
        </nav>

        <h1 className="mt-3 font-display text-[2.2rem] leading-tight md:text-5xl">{h1}</h1>
        <p className="mt-1 text-sm text-muted">{fmt(p.spokenBy, { name: speaker })}</p>

        <section aria-labelledby="sa" className="relative mt-6 rounded-sm bg-surface px-6 py-9 shadow-[0_1px_0_var(--line),0_12px_30px_-18px_rgb(0_0_0/0.35)]">
          <Frame inset={8} />
          <h2 id="sa" className="sr-only">{p.sanskritHeading}</h2>
          <ShlokText shlok={s} showTransliteration size="lg" className="relative" />
        </section>

        <section className="mt-9">
          <h2 className="font-display text-2xl">{fmt(p.meaningHeading, { id: s.id })}</h2>
          <p className="mt-3 text-[1.08rem] leading-relaxed">{s.meaning}</p>
        </section>

        <section className="mt-8 rounded-xl border border-line bg-surface p-5">
          <h2 className="eyebrow text-accent">{p.lessonHeading}</h2>
          <p className="mt-2 font-display text-[1.6rem] leading-snug">{s.lesson}</p>
        </section>

        {moods.length > 0 && (
          <section className="mt-8">
            <h2 className="eyebrow">{p.topicsForVerse}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {moods.map((m) => (
                <li key={m.id}>
                  <Link href={gitaTopicPath(m.id, lang)} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-accent/50">
                    <MoodIcon mood={m.id} size={15} className="text-accent" /> {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label={p.gita} className="mt-10 grid grid-cols-2 border-y border-line">
          {prev ? (
            <Link href={gitaVersePath(prev, lang)} className="flex flex-col gap-0.5 py-4 pr-3 hover:text-accent">
              <span className="flex items-center gap-1 text-xs text-muted"><ArrowLeft size={13} aria-hidden /> {p.prevVerse}</span>
              <span className="font-display text-lg">{prev.id}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={gitaVersePath(next, lang)} className="flex flex-col items-end gap-0.5 border-l border-line py-4 pl-3 hover:text-accent">
              <span className="flex items-center gap-1 text-xs text-muted">{p.nextVerse} <ArrowRight size={13} aria-hidden /></span>
              <span className="font-display text-lg">{next.id}</span>
            </Link>
          )}
        </nav>
        <p className="mt-4 text-center text-sm">
          <Link href={gitaChapterPath(s.chapter, lang)} className="font-semibold text-accent hover:underline">
            {fmt(p.backToChapter, { n: num(lang, s.chapter) })}
          </Link>
        </p>

        <Ornament className="mx-auto mt-10 text-accent/60" />
        <section className="mt-6 rounded-2xl border border-accent/30 bg-accent-soft/50 p-6 text-center">
          <h2 className="font-display text-2xl">{p.appCta}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{p.appCtaText}</p>
          <div className="mt-4 flex justify-center">
            <AccountCta size="lg" />
          </div>
        </section>
      </article>
    </PublicShell>
  );
}
