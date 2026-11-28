import Link from "next/link";
import { PageHeader } from "./PageHeader";
import { LEGAL } from "@/lib/legal";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** A value from LEGAL, or a loud marker if it hasn't been filled in yet. */
export function Fill({ value, label }: { value: string | null | undefined; label: string }) {
  if (value) return <>{value}</>;
  return <mark className="bg-yellow-200 px-1 font-semibold text-ink">[{label}: to be confirmed]</mark>;
}

/** Who we are, in one line: "LocalPT is run by X (sole trader), address. Email: y". */
export function WhoWeAre() {
  return (
    <>
      <p>
        {LEGAL.tradingName} (<Link href="/">{"localpt.co.uk"}</Link>) is a trading name of{" "}
        <strong><Fill value={LEGAL.entity} label="legal name" /></strong>
        {LEGAL.kind === "company" ? (
          <>, a company registered in England and Wales with number <Fill value={LEGAL.companyNumber} label="company number" />, registered office </>
        ) : LEGAL.kind === "sole trader" ? (
          <>, a sole trader, of </>
        ) : (
          <>, of </>
        )}
        <Fill value={LEGAL.address} label="postal address" />.
      </p>
      <p>
        Email: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
        {LEGAL.vatNumber ? <>. VAT number: {LEGAL.vatNumber}</> : null}.
      </p>
    </>
  );
}

/**
 * The layout every legal page shares: header, a numbered contents list in the site's
 * "timetable" style (thin rules, numbers on the right), then numbered sections.
 */
export function LegalDoc({
  title, intro, sections, related,
}: { title: string; intro: React.ReactNode; sections: LegalSection[]; related?: { href: string; label: string }[] }) {
  const n = (i: number) => String(i + 1).padStart(2, "0");
  return (
    <>
      <PageHeader eyebrow="The small print" title={title}>
        {intro}
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink">Last updated {LEGAL.updated}</p>
      </PageHeader>
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow text-muted">On this page</p>
          <ol className="mt-3 border-t border-ink text-sm">
            {sections.map((s, i) => (
              <li key={s.id} className="border-b border-line">
                <a href={`#${s.id}`} className="flex items-baseline justify-between gap-3 py-2 hover:text-accent">
                  <span>{s.title}</span>
                  <span className="text-xs tabular-nums text-muted">{n(i)}</span>
                </a>
              </li>
            ))}
          </ol>
          {related && related.length > 0 && (
            <>
              <p className="eyebrow mt-8 text-muted">Also read</p>
              <ul className="mt-3 border-t border-ink text-sm">
                {related.map((r) => (
                  <li key={r.href} className="border-b border-line">
                    <Link href={r.href} className="flex items-baseline justify-between py-2 font-semibold hover:text-accent">
                      {r.label} <span aria-hidden>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>
        <article className="legal min-w-0 max-w-2xl text-[15px] leading-relaxed">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24 border-t border-line pt-6 pb-8 first:border-t-0 first:pt-0">
              <h2 className="display flex items-baseline gap-3 text-2xl">
                <span className="text-sm tabular-nums text-accent">{n(i)}</span>
                {s.title}
              </h2>
              <div className="mt-4 space-y-3">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
