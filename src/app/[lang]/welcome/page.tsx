import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CloudSun, Flame, MessageCircleQuestion } from "lucide-react";
import { getChapters, getMoods, getShlokById } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaTopicPath, gitaVersePath } from "@/lib/paths";
import { absolute, alternates } from "@/lib/seo";
import { localize } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { num } from "@/lib/devanagari";
import { Frame, Ornament } from "@/components/ui/Brand";
import { MoodIcon } from "@/components/ui/MoodIcon";
import { PublicShell } from "@/components/public/PublicShell";
import { AccountCta } from "@/components/public/AccountCta";
import { JsonLd } from "@/components/public/JsonLd";

/** The verses people search for most — linked from the home page. */
const FAMOUS = ["2.47", "2.20", "18.66", "4.7", "2.14", "6.5", "2.48", "3.35"];
const FAQ_KEYS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: { absolute: t.pub.landingMetaTitle },
    description: t.pub.landingMetaDesc,
    // Served at "/" (or "/hi") for signed-out visitors; this internal address is never the canonical one.
    alternates: alternates(lang, "/"),
    openGraph: { title: t.pub.landingMetaTitle, description: t.pub.landingMetaDesc, url: localize(lang, "/") },
  };
}

export default async function LandingPage() {
  const { lang, t } = await getI18n();
  const p = t.pub;
  const faq = FAQ_KEYS.map((i) => ({ q: p[`q${i}`], a: p[`a${i}`] }));
  const famous = FAMOUS.map((id) => getShlokById(id, lang)).filter((s) => s !== undefined);
  const features = [
    { icon: BookOpen, title: p.f1Title, text: p.f1Text },
    { icon: CloudSun, title: p.f2Title, text: p.f2Text },
    { icon: MessageCircleQuestion, title: p.f3Title, text: p.f3Text },
    { icon: Flame, title: p.f4Title, text: p.f4Text },
  ];
  const home = absolute(localize(lang, "/"));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "Gita Scroll", url: home, inLanguage: lang === "hi" ? "hi" : "en", description: p.landingMetaDesc },
      { "@type": "Organization", name: "Gita Scroll", url: home, logo: absolute("/icons/icon-512.png") },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <PublicShell>
      <JsonLd data={jsonLd} />
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-6 md:px-6 md:pt-20">
        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow text-accent">{p.heroKicker}</p>
            <h1 className="mt-3 font-display text-[2.6rem] leading-[1.05] md:text-6xl">{p.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/80">{p.heroText}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <AccountCta size="lg" />
              <Link href={gitaHubPath(lang)} className="inline-flex h-12 items-center rounded-full border border-line bg-surface px-6 font-semibold hover:border-accent/50">
                {p.heroSecondary}
              </Link>
            </div>
          </div>
          {famous[0] && (
            <Link href={gitaVersePath(famous[0], lang)} className="relative block rounded-sm bg-surface px-7 py-10 text-center shadow-[0_1px_0_var(--line),0_24px_50px_-26px_rgb(0_0_0/0.45)] hover:shadow-[0_1px_0_var(--line),0_28px_60px_-24px_rgb(0_0_0/0.5)]">
              <Frame inset={8} />
              <p className="relative text-sm font-semibold text-accent">Bhagavad Gita {num(lang, famous[0].id)}</p>
              <p lang="sa" className="relative mt-4 font-sanskrit text-xl leading-relaxed">{famous[0].sanskrit.join(" ")}</p>
              <Ornament className="relative mx-auto my-5 text-accent/70" />
              <p className="relative font-display text-2xl leading-snug">{famous[0].lesson}</p>
            </Link>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-6">
        <h2 className="font-display text-3xl">{p.featuresTitle}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-xl border border-line bg-surface p-5">
              <Icon size={22} className="text-accent" aria-hidden />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Famous verses */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-6">
        <h2 className="font-display text-3xl">{p.famousTitle}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {famous.map((s) => (
            <li key={s.id}>
              <Link href={gitaVersePath(s, lang)} className="flex h-full flex-col rounded-xl border border-line bg-surface p-5 hover:border-accent/50">
                <span className="text-sm font-semibold text-accent">Bhagavad Gita {num(lang, s.id)}</span>
                <span className="mt-2 font-display text-lg leading-snug">{s.lesson}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Chapters */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-6">
        <h2 className="font-display text-3xl">{p.chaptersTitle}</h2>
        <p className="mt-2 text-muted">{p.chaptersText}</p>
        <ul className="mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {getChapters(lang).map((c) => (
            <li key={c.number}>
              <Link href={gitaChapterPath(c.number, lang)} className="flex items-baseline gap-3 border-b border-line py-3 hover:text-accent">
                <span className="w-7 font-display text-xl text-accent">{num(lang, c.number)}</span>
                <span className="font-semibold">{c.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Topics */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-6">
        <h2 className="font-display text-3xl">{p.topicsTitle}</h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {getMoods(lang).map((m) => (
            <li key={m.id}>
              <Link href={gitaTopicPath(m.id, lang)} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium hover:border-accent/50">
                <MoodIcon mood={m.id} size={16} className="text-accent" /> {m.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ — clear answers for people and for AI answer engines */}
      <section className="mx-auto max-w-3xl px-4 pt-16 md:px-6">
        <h2 className="font-display text-3xl">{p.faqTitle}</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faq.map((f) => (
            <details key={f.q} className="group py-4" open={f === faq[0]}>
              <summary className="cursor-pointer list-none font-semibold marker:hidden">
                <h3 className="inline">{f.q}</h3>
              </summary>
              <p className="mt-2 leading-relaxed text-ink/85">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 pt-14 md:px-6">
        <div className="rounded-2xl border border-accent/30 bg-accent-soft/50 p-8 text-center">
          <h2 className="font-display text-3xl">{p.ctaTitle}</h2>
          <p className="mx-auto mt-2 max-w-lg text-muted">{p.ctaText}</p>
          <div className="mt-5 flex justify-center"><AccountCta size="lg" /></div>
        </div>
      </section>
    </PublicShell>
  );
}
