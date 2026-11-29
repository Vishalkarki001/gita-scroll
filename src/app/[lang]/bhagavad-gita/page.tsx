import type { Metadata } from "next";
import Link from "next/link";
import { getChapterShloks, getChapters, getMoods } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaTopicPath } from "@/lib/paths";
import { absolute, alternates } from "@/lib/seo";
import { fmt, localize } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { num } from "@/lib/devanagari";
import { MoodIcon } from "@/components/ui/MoodIcon";
import { PublicShell } from "@/components/public/PublicShell";
import { JsonLd } from "@/components/public/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: { absolute: t.pub.hubMetaTitle },
    description: t.pub.hubMetaDesc,
    alternates: alternates(lang, "/bhagavad-gita"),
    openGraph: { title: t.pub.hubMetaTitle, description: t.pub.hubMetaDesc },
  };
}

export default async function PublicHubPage() {
  const { lang, t } = await getI18n();
  const p = t.pub;
  const chapters = getChapters(lang);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: p.home, item: absolute(localize(lang, "/")) },
          { "@type": "ListItem", position: 2, name: p.gita, item: absolute(gitaHubPath(lang)) },
        ],
      },
      {
        "@type": "Book",
        name: "Bhagavad Gita",
        alternateName: "श्रीमद्भगवद्गीता",
        url: absolute(gitaHubPath(lang)),
        inLanguage: ["sa", lang === "hi" ? "hi" : "en"],
        numberOfPages: chapters.length,
        description: p.hubText,
        hasPart: chapters.map((c) => ({ "@type": "Chapter", position: c.number, name: c.title, url: absolute(gitaChapterPath(c.number, lang)) })),
      },
    ],
  };

  return (
    <PublicShell>
      <JsonLd data={jsonLd} />
      <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6">
        <h1 className="font-display text-[2.2rem] leading-tight md:text-5xl">{p.hubTitle}</h1>
        <p className="mt-4 max-w-3xl text-[1.08rem] leading-relaxed text-ink/85">{p.hubText}</p>

        <ol className="mt-10 grid gap-x-10 md:grid-cols-2">
          {chapters.map((c) => (
            <li key={c.number} className="border-b border-line">
              <Link href={gitaChapterPath(c.number, lang)} className="group flex gap-4 py-5">
                <span className="w-12 shrink-0 text-center font-display text-4xl leading-none text-accent">{num(lang, c.number)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-xl group-hover:text-accent">{c.title}</span>
                    <span className="shrink-0 text-xs text-faint">{fmt(p.versesLabel, { n: getChapterShloks(c.number).length })}</span>
                  </span>
                  <span lang="sa" className="block font-sanskrit text-sm text-muted">{lang === "hi" ? c.nameRoman : c.name}</span>
                  <span className="mt-1.5 block text-sm leading-snug text-ink/80">{c.about}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <section id="topics" className="mt-14 scroll-mt-20">
          <h2 className="font-display text-3xl">{p.topicsTitle}</h2>
          <p className="mt-2 text-muted">{p.topicsText}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {getMoods(lang).map((m) => (
              <li key={m.id}>
                <Link href={gitaTopicPath(m.id, lang)} className="flex h-full items-start gap-3 rounded-xl border border-line bg-surface p-4 hover:border-accent/50">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                    <MoodIcon mood={m.id} size={19} />
                  </span>
                  <span>
                    <span className="block font-semibold">{m.label}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted">{m.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PublicShell>
  );
}
