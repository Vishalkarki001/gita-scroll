import type { Metadata } from "next";
import Link from "next/link";
import { gitaHubPath } from "@/lib/paths";
import { absolute, alternates } from "@/lib/seo";
import { CONTENT_UPDATED } from "@/lib/site";
import { localize } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { PublicShell } from "@/components/public/PublicShell";
import { AccountCta } from "@/components/public/AccountCta";
import { JsonLd } from "@/components/public/JsonLd";

/** /about: what the site is, where the text comes from and how the meanings are written (trust signals for search and AI answers). */
export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: { absolute: t.pub.aboutMetaTitle },
    description: t.pub.aboutMetaDesc,
    alternates: alternates(lang, "/about"),
    openGraph: { title: t.pub.aboutMetaTitle, description: t.pub.aboutMetaDesc, url: localize(lang, "/about") },
  };
}

export default async function AboutPage() {
  const { lang, t } = await getI18n();
  const p = t.pub;
  const sections = [
    [p.aboutWhatTitle, p.aboutWhat],
    [p.aboutSourceTitle, p.aboutSource],
    [p.aboutCountTitle, p.aboutCount],
    [p.aboutAppTitle, p.aboutApp],
    [p.aboutAiTitle, p.aboutAi],
  ] as const;
  const url = absolute(localize(lang, "/about"));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        name: p.aboutH1,
        url,
        inLanguage: lang === "hi" ? "hi" : "en",
        description: p.aboutMetaDesc,
        dateModified: CONTENT_UPDATED,
        mainEntity: {
          "@type": "Organization",
          name: "Gita Scroll",
          url: absolute(localize(lang, "/")),
          description: p.aboutIntro,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: p.home, item: absolute(localize(lang, "/")) },
          { "@type": "ListItem", position: 2, name: p.aboutH1, item: url },
        ],
      },
    ],
  };

  return (
    <PublicShell>
      <JsonLd data={jsonLd} />
      <article className="mx-auto max-w-3xl px-4 pt-8 md:px-6">
        <h1 className="font-display text-[2.2rem] leading-tight md:text-5xl">{p.aboutH1}</h1>
        <p className="mt-4 text-[1.1rem] leading-relaxed text-ink/85">{p.aboutIntro}</p>
        {sections.map(([title, text]) => (
          <section key={title} className="mt-9">
            <h2 className="font-display text-2xl">{title}</h2>
            <p className="mt-2 leading-relaxed text-ink/85">{text}</p>
          </section>
        ))}
        <p className="mt-9">
          <Link href={gitaHubPath(lang)} className="font-semibold text-accent hover:underline">{p.hubTitle} →</Link>
        </p>
        <section className="mt-10 rounded-2xl border border-accent/30 bg-accent-soft/50 p-6 text-center">
          <h2 className="font-display text-2xl">{p.appCta}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{p.appCtaText}</p>
          <div className="mt-4 flex justify-center"><AccountCta size="lg" /></div>
        </section>
      </article>
    </PublicShell>
  );
}
