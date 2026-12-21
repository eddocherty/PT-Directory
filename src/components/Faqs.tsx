import { JsonLd } from "./JsonLd";

export type Faq = { q: string; a: string };

/** A "quick answers" block with matching FAQ markup. The markup only ever says what the page shows. */
export function Faqs({ title, faqs }: { title: string; faqs: Faq[] }) {
  if (!faqs.length) return null;
  return (
    <section className="border-t border-line">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="display text-2xl">{title}</h2>
        <dl className="mt-4 max-w-3xl border-t border-line">
          {faqs.map((f) => (
            <div key={f.q} className="border-b border-line py-4">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1.5 text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
