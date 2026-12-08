import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getChapter, getChapterShloks, getChapters } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaVersePath } from "@/lib/paths";
import { parseChapterSlug } from "@/lib/public-params";
import { absolute, alternates, clip, fitTitle } from "@/lib/seo";
import { fmt, localize, type Lang } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { num } from "@/lib/devanagari";
import { PublicShell } from "@/components/public/PublicShell";
import { AccountCta } from "@/components/public/AccountCta";
import { JsonLd } from "@/components/public/JsonLd";
import { Faq, faqJsonLd } from "@/components/public/Faq";
import { CONTENT_UPDATED } from "@/lib/site";

/** The verses most often quoted from their chapters. */
const KEY_VERSES = ["2.47", "3.35", "4.7", "6.5", "9.22", "11.32", "18.66"];

export function generateStaticParams() {
  return getChapters().map((c) => ({ chapter: `chapter-${c.number}` }));
}

async function load(params: PageProps<"/[lang]/bhagavad-gita/[chapter]">["params"], lang: Lang) {
  const n = parseChapterSlug((await params).chapter);
  const chapter = n ? getChapter(n, lang) : undefined;
  return chapter ? { chapter, shloks: getChapterShloks(chapter.number, lang) } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/bhagavad-gita/[chapter]">): Promise<Metadata> {
  const { lang, t } = await getI18n();
  const data = await load(params, lang);
  if (!data) return {};
  const { chapter: c, shloks } = data;
  const vars = { n: c.number, name: c.title, count: shloks.length, about: c.about };
  const title = fitTitle(fmt(t.pub.chapterMetaTitle, vars), fmt(t.pub.chapterMetaTitleShort, vars), fmt(t.pub.chapterH1, vars));
  return {
    title: { absolute: title },
    description: clip(fmt(t.pub.chapterMetaDesc, vars), 160),
    alternates: alternates(lang, `/bhagavad-gita/chapter-${c.number}`),
    openGraph: { title, description: c.about, type: "article" },
  };
}

export default async function PublicChapterPage({ params }: PageProps<"/[lang]/bhagavad-gita/[chapter]">) {
  const { lang, t } = await getI18n();
  const data = await load(params, lang);
  if (!data) notFound();
  const { chapter: c, shloks } = data;
  const p = t.pub;
  const all = getChapters(lang);
  const prev = all.find((x) => x.number === c.number - 1);
  const next = all.find((x) => x.number === c.number + 1);
  const url = absolute(gitaChapterPath(c.number, lang));
  // The chapter's best-known verse: a widely quoted one if the chapter has it, else the app's first
  // highlight, else the first verse that speaks to a feeling.
  const key =
    shloks.find((s) => KEY_VERSES.includes(s.id)) ?? shloks.find((s) => s.highlight) ?? shloks.find((s) => s.moods?.length) ?? shloks[0];
  const faq = [
    { q: fmt(p.chapterQAbout, { n: c.number }), a: c.about },
    { q: fmt(p.chapterQCount, { n: c.number }), a: fmt(p.chapterACount, { n: c.number, name: c.title, sanskrit: lang === "hi" ? c.nameRoman : c.name, count: shloks.length }) },
    { q: fmt(p.chapterQKey, { n: c.number }), a: fmt(p.chapterAKey, { id: key.id, lesson: key.lesson }) },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: p.home, item: absolute(localize(lang, "/")) },
          { "@type": "ListItem", position: 2, name: p.gita, item: absolute(gitaHubPath(lang)) },
          { "@type": "ListItem", position: 3, name: fmt(p.chapterLabel, { n: c.number }), item: url },
        ],
      },
      {
        "@type": "Chapter",
        name: fmt(p.chapterH1, { n: c.number, name: c.title }),
        alternateName: c.name,
        position: c.number,
        url,
        inLanguage: lang === "hi" ? "hi" : "en",
        abstract: c.about,
        dateModified: CONTENT_UPDATED,
        isPartOf: { "@type": "Book", name: "Bhagavad Gita", url: absolute(gitaHubPath(lang)) },
        hasPart: shloks.map((s) => ({ "@type": "CreativeWork", name: `Bhagavad Gita ${s.id}`, url: absolute(gitaVersePath(s, lang)) })),
      },
      faqJsonLd(faq),
    ],
  };

  return (
    <PublicShell>
      <JsonLd data={jsonLd} />
      <div className="mx-auto max-w-4xl px-4 pt-6 md:px-6">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href={gitaHubPath(lang)} className="hover:text-accent">{p.gita}</Link>
          <span className="mx-1.5 text-faint">/</span>
          <span>{fmt(p.chapterLabel, { n: num(lang, c.number) })}</span>
        </nav>
        <h1 className="mt-3 font-display text-[2.1rem] leading-tight md:text-5xl">{fmt(p.chapterH1, { n: num(lang, c.number), name: c.title })}</h1>
        <p lang="sa" className="mt-1 font-sanskrit text-lg text-accent">{lang === "hi" ? c.nameRoman : c.name}</p>
        <p className="mt-4 max-w-2xl text-[1.08rem] leading-relaxed text-ink/85">{c.about}</p>
        <p className="mt-2 text-sm text-muted">{fmt(p.versesLabel, { n: shloks.length })}</p>

        <h2 className="mt-10 font-display text-2xl">{fmt(p.versesHeading, { count: shloks.length, n: num(lang, c.number) })}</h2>
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {shloks.map((s) => (
            <li key={s.id}>
              <Link href={gitaVersePath(s, lang)} className="group flex gap-4 py-4 hover:bg-surface/60 md:px-2">
                <span className="w-14 shrink-0 pt-0.5 font-display text-lg text-accent tabular-nums">{num(lang, s.id)}</span>
                <span className="min-w-0 flex-1">
                  <span lang="sa" className="block font-sanskrit text-[0.95rem] text-muted">{s.sanskrit[0]}</span>
                  <span className="mt-1 block font-semibold group-hover:text-accent">{s.lesson}</span>
                  <span className="mt-1 line-clamp-2 block text-sm leading-snug text-muted">{s.meaning}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <Faq heading={fmt(p.chapterFaqHeading, { n: num(lang, c.number) })} items={faq} className="mt-10" />

        <nav aria-label={p.navChapters} className="mt-8 grid grid-cols-2 gap-3">
          {prev ? (
            <Link href={gitaChapterPath(prev.number, lang)} className="rounded-xl border border-line bg-surface p-4 hover:border-accent/50">
              <span className="flex items-center gap-1 text-xs text-muted"><ArrowLeft size={13} aria-hidden /> {p.prevChapter}</span>
              <span className="mt-1 block font-display text-lg">{prev.number}. {prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={gitaChapterPath(next.number, lang)} className="rounded-xl border border-line bg-surface p-4 text-right hover:border-accent/50">
              <span className="flex items-center justify-end gap-1 text-xs text-muted">{p.nextChapter} <ArrowRight size={13} aria-hidden /></span>
              <span className="mt-1 block font-display text-lg">{next.number}. {next.title}</span>
            </Link>
          )}
        </nav>

        <section className="mt-10 rounded-2xl border border-accent/30 bg-accent-soft/50 p-6 text-center">
          <h2 className="font-display text-2xl">{p.appCta}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{p.appCtaText}</p>
          <div className="mt-4 flex justify-center"><AccountCta size="lg" /></div>
        </section>
      </div>
    </PublicShell>
  );
}
