/**
 * Questions with short, direct answers: easy for people to scan and for answer engines (Google AI
 * Overviews, ChatGPT, Perplexity) to quote. Pair with faqJsonLd() so the structured data matches
 * the text on the page word for word.
 */
export type FaqItem = { q: string; a: string };

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

export function Faq({ heading, items, className = "" }: { heading: string; items: FaqItem[]; className?: string }) {
  return (
    <section className={className}>
      <h2 className="font-display text-2xl">{heading}</h2>
      <dl className="mt-4 divide-y divide-line border-y border-line">
        {items.map(({ q, a }) => (
          <div key={q} className="py-4">
            <dt className="font-semibold">{q}</dt>
            <dd className="mt-1.5 leading-relaxed text-ink/85">{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
