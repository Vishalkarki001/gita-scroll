import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMood, getMoodShloks, getMoods } from "@/lib/gita";
import { gitaHubPath, gitaTopicPath, gitaVersePath, SLUG_TO_MOOD, TOPIC_SLUGS } from "@/lib/paths";
import { absolute, alternates, clip } from "@/lib/seo";
import { fmt, localize, type Lang } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { num } from "@/lib/devanagari";
import type { MoodId } from "@/types/gita";
import { MoodIcon } from "@/components/ui/MoodIcon";
import { PublicShell } from "@/components/public/PublicShell";
import { AccountCta } from "@/components/public/AccountCta";
import { JsonLd } from "@/components/public/JsonLd";

export function generateStaticParams() {
  return Object.values(TOPIC_SLUGS).map((topic) => ({ topic }));
}

async function load(params: PageProps<"/[lang]/bhagavad-gita/for/[topic]">["params"], lang: Lang) {
  const id = SLUG_TO_MOOD[(await params).topic];
  const mood = id ? getMood(id, lang) : undefined;
  return mood ? { mood, shloks: getMoodShloks(mood.id as MoodId, lang) } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/bhagavad-gita/for/[topic]">): Promise<Metadata> {
  const { lang, t } = await getI18n();
  const data = await load(params, lang);
  if (!data) return {};
  const vars = { topic: data.mood.label, tagline: data.mood.tagline, n: data.shloks.length };
  const title = fmt(t.pub.topicMetaTitle, vars);
  return {
    title: { absolute: title },
    description: clip(fmt(t.pub.topicMetaDesc, vars), 160),
    alternates: alternates(lang, `/bhagavad-gita/for/${TOPIC_SLUGS[data.mood.id]}`),
    openGraph: { title, description: data.mood.tagline, type: "article" },
  };
}

export default async function PublicTopicPage({ params }: PageProps<"/[lang]/bhagavad-gita/for/[topic]">) {
  const { lang, t } = await getI18n();
  const data = await load(params, lang);
  if (!data) notFound();
  const { mood, shloks } = data;
  const p = t.pub;
  const url = absolute(gitaTopicPath(mood.id, lang));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: p.home, item: absolute(localize(lang, "/")) },
          { "@type": "ListItem", position: 2, name: p.gita, item: absolute(gitaHubPath(lang)) },
          { "@type": "ListItem", position: 3, name: mood.label, item: url },
        ],
      },
      {
        "@type": "ItemList",
        name: fmt(p.topicH1, { topic: mood.label }),
        url,
        numberOfItems: shloks.length,
        itemListElement: shloks.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: `Bhagavad Gita ${s.id}: ${s.lesson}`, url: absolute(gitaVersePath(s, lang)) })),
      },
    ],
  };

  return (
    <PublicShell>
      <JsonLd data={jsonLd} />
      <div className="mx-auto max-w-4xl px-4 pt-6 md:px-6">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href={gitaHubPath(lang)} className="hover:text-accent">{p.gita}</Link>
          <span className="mx-1.5 text-faint">/</span>
          <span>{mood.label}</span>
        </nav>
        <div className="mt-4 flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
            <MoodIcon mood={mood.id} size={26} />
          </span>
          <div>
            <h1 className="font-display text-[2rem] leading-tight md:text-5xl">{fmt(p.topicH1, { topic: mood.label })}</h1>
            <p className="mt-2 max-w-2xl text-[1.08rem] leading-relaxed text-ink/85">{mood.tagline}</p>
          </div>
        </div>

        <h2 className="mt-10 font-display text-2xl">{fmt(p.topicsHeading, { n: shloks.length })}</h2>
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {shloks.map((s) => (
            <li key={s.id}>
              <Link href={gitaVersePath(s, lang)} className="group flex gap-4 py-4 hover:bg-surface/60 md:px-2">
                <span className="w-14 shrink-0 pt-0.5 font-display text-lg text-accent tabular-nums">{num(lang, s.id)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold group-hover:text-accent">{s.lesson}</span>
                  <span className="mt-1 line-clamp-2 block text-sm leading-snug text-muted">{s.meaning}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <section className="mt-10">
          <h2 className="eyebrow">{p.topicsTitle}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {getMoods(lang)
              .filter((m) => m.id !== mood.id)
              .map((m) => (
                <li key={m.id}>
                  <Link href={gitaTopicPath(m.id, lang)} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-accent/50">
                    <MoodIcon mood={m.id} size={15} className="text-accent" /> {m.label}
                  </Link>
                </li>
              ))}
          </ul>
        </section>

        <section className="mt-10 rounded-2xl border border-accent/30 bg-accent-soft/50 p-6 text-center">
          <h2 className="font-display text-2xl">{p.appCta}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{p.appCtaText}</p>
          <div className="mt-4 flex justify-center"><AccountCta size="lg" /></div>
        </section>
      </div>
    </PublicShell>
  );
}
