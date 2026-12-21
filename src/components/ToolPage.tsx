import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { TrainerFinder, type FinderTown } from "./TrainerFinder";
import { abs } from "@/lib/site";

export type Faq = { q: string; a: string };

/** The shared layout for a calculator page: heading, the tool, a "find a trainer near you" box, then the notes. */
export function ToolPage({ path, crumb, title, intro, tool, towns, finder, faqs, note, children, forTrainers = false }: {
  path: string;
  crumb: string;
  title: string;
  intro: string;
  tool: React.ReactNode;
  /** The "find a trainer near you" box. Left out on the tools made for trainers themselves. */
  towns?: FinderTown[];
  finder?: { heading: string; fallback: { href: string; label: string } };
  faqs: Faq[];
  note: string;
  children?: React.ReactNode;
  /** A business tool for trainers: sits under /for-trainers rather than the fitness tools. */
  forTrainers?: boolean;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: crumb, url: abs(path), applicationCategory: forTrainers ? "BusinessApplication" : "HealthApplication", operatingSystem: "Any", isAccessibleForFree: true }} />
      <Breadcrumbs items={[forTrainers ? { name: "For trainers", href: "/for-trainers" } : { name: "Tools", href: "/tools" }, { name: crumb, href: path }]} className="mb-6" />
      <h1 className="display max-w-3xl text-4xl sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>
      <div className="mt-10">{tool}</div>
      {towns && finder && <div className="mt-14 max-w-3xl"><TrainerFinder towns={towns} heading={finder.heading} fallback={finder.fallback} /></div>}
      <section className="mt-14 max-w-3xl">
        <h2 className="display text-3xl">About the numbers</h2>
        <dl className="mt-4 border-t border-line">
          {faqs.map((f) => (
            <div key={f.q} className="border-b border-line py-4">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1.5 text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-muted">{note}</p>
      </section>
      {children}
    </div>
  );
}
