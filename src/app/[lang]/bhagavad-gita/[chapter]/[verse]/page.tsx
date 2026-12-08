import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAllShloks, getChapter, getChapterShloks, getMoodShloks, getMoods, getNeighbours, getShlok, speakerName } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaTopicPath, gitaVersePath } from "@/lib/paths";
import { parseChapterSlug, parseVerseSlug } from "@/lib/public-params";
import { absolute, alternates, capitalize, clip, firstWords, fitTitle, plainLatin } from "@/lib/seo";
import { fmt, localize, type Lang } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { num } from "@/lib/devanagari";
import { ShlokText } from "@/components/shlok/ShlokText";
import { Frame, Ornament } from "@/components/ui/Brand";
import { MoodIcon } from "@/components/ui/MoodIcon";
import { PublicShell } from "@/components/public/PublicShell";
import { AccountCta } from "@/components/public/AccountCta";
import { JsonLd } from "@/components/public/JsonLd";
import { faqJsonLd } from "@/components/public/Faq";
import { CONTENT_UPDATED } from "@/lib/site";
import type { Shlok } from "@/types/gita";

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
  // As many opening words as fit in a search result (long Sanskrit compounds can take the whole line).
  const start = (n: number) => (lang === "hi" ? firstWords(s.sanskrit[0], n) : capitalize(plainLatin(firstWords(s.transliteration[0], n))));
  const title = fitTitle(...[4, 3, 2, 1].map((n) => fmt(t.pub.verseMetaTitle, { id: s.id, start: start(n) })), fmt(t.pub.verseMetaTitleBare, { id: s.id }));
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
  const count = getChapterShloks(s.chapter, lang).length;
  const facts = { speaker, v: s.verse, count, n: s.chapter, name: chapter.title, id: s.id };
  const related = moods.length ? relatedVerses(s, getMoodShloks(moods[0].id, lang)) : [];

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
        position: s.verse,
        dateModified: CONTENT_UPDATED,
        isPartOf: { "@type": "Book", name: "Bhagavad Gita", url: absolute(gitaHubPath(lang)) },
        author: { "@type": "Organization", name: "Gita Scroll", url: absolute(localize(lang, "/about")) },
        publisher: { "@type": "Organization", name: "Gita Scroll" },
      },
      // Each answer is on the page: the meaning section, the line under the title, the lesson box.
      faqJsonLd([
        { q: fmt(p.verseQMeaning, { id: s.id }), a: s.meaning },
        { q: fmt(p.verseQSpeaker, { id: s.id }), a: fmt(p.verseASpeaker, facts) },
        { q: fmt(p.verseQLesson, { id: s.id }), a: s.lesson },
      ]),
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
        <p className="mt-1 text-sm text-muted">{fmt(p.verseFacts, { ...facts, v: num(lang, s.verse), count: num(lang, count), n: num(lang, s.chapter) })}</p>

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

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-2xl">{fmt(p.relatedHeading, { topic: moods[0].topic })}</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={gitaVersePath(r, lang)} className="group flex gap-4 py-3 hover:bg-surface/60 md:px-2">
                    <span className="w-14 shrink-0 font-display text-lg text-accent tabular-nums">{num(lang, r.id)}</span>
                    <span className="min-w-0 flex-1 font-semibold group-hover:text-accent">{r.lesson}</span>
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

/** Up to four other verses on the same topic, the closest ones in the Gita first (not the neighbours). */
function relatedVerses(s: Shlok, sameTopic: Shlok[]): Shlok[] {
  const order = (x: Shlok) => x.chapter * 1000 + x.verse;
  const here = order(s);
  return sameTopic
    .filter((x) => x.id !== s.id && Math.abs(order(x) - here) > 1)
    .sort((a, b) => Math.abs(order(a) - here) - Math.abs(order(b) - here))
    .slice(0, 4)
    .sort((a, b) => order(a) - order(b));
}
