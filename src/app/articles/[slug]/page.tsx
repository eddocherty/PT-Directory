import type { Metadata } from "next";
import { NewYearSignup } from "@/components/NewYearSignup";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrainerMentions } from "@/components/TrainerMentions";
import { TownLinks } from "@/components/TownLinks";
import { ArticleNextUp } from "@/components/NextUp";
import { AdNote, AdRows } from "@/components/AdRows";
import { liveAds } from "@/lib/affiliates";
import { articleBy, buildableArticles, isForTrainers, isScheduled, articlesIn, dateLabel, readingMinutes, sectionName, type ArticleTable } from "@/lib/articles";
import { formatPrice, getProduct } from "@/lib/products";
import { SITE_NAME, abs, seoTitle } from "@/lib/site";
import { LEGAL } from "@/lib/legal";
import { ONLINE_PRICE_LABEL } from "@/lib/stripe";

// The person who reads and signs off every article before it goes live. Shown as "Ed Docherty".
const EDITOR = { name: LEGAL.entity?.replace(/^Edward\b/, "Ed") ?? SITE_NAME };

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => buildableArticles().map((g) => ({ slug: g.slug }));
export const dynamicParams = false;
/** Re-checked hourly, so a scheduled piece goes live on its day without a redeploy. */
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = articleBy((await params).slug);
  if (!g) return {};
  const image = { url: `/articles/${g.slug}.jpg`, width: 1800, height: 1125, alt: g.photo.alt };
  return {
    title: seoTitle(g.title),
    description: g.summary,
    alternates: { canonical: `/articles/${g.slug}` },
    openGraph: { type: "article", title: g.headline, description: g.summary, images: [image], publishedTime: g.published, modifiedTime: g.updated },
    twitter: { card: "summary_large_image", title: g.headline, description: g.summary, images: [image.url] },
    ...(g.status === "draft" || isScheduled(g) ? { robots: { index: false, follow: false } } : {}),
  };
}

const pad = (n: number) => String(n + 1).padStart(2, "0");

/** A section's table: reads as rows on every screen size, and scrolls sideways on its own if it can't fit a phone. */
function SectionTable({ t }: { t: ArticleTable }) {
  const wide = t.head.length > 2;
  return (
    <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label={t.caption}>
      <table className={`w-full border-t-2 border-ink text-left text-[15px] leading-snug${wide ? " max-sm:text-sm" : ""}`}>
        <caption className="pb-3 text-left text-sm font-bold">{t.caption}</caption>
        <thead>
          <tr className="border-b border-ink">
            {t.head.map((h, i) => <th key={h} scope="col" className={`py-2 text-sm font-semibold text-muted ${i < t.head.length - 1 ? "pr-3 sm:pr-5" : ""} ${wide && i > 0 ? "text-right align-bottom" : ""}`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((r) => {
            const source = r[t.head.length];
            return (
              <tr key={r[0] + r[1]} className="border-b border-line align-top">
                <th scope="row" className={`py-2.5 pr-3 font-semibold sm:pr-5 ${wide ? "" : "w-2/5"}`}>
                  {source ? <a href={source} rel="nofollow noopener" target="_blank" className="underline decoration-line underline-offset-2 hover:text-accent">{r[0]}</a> : r[0]}
                </th>
                {r.slice(1, t.head.length).map((c, i) => <td key={i} className={`py-2.5 ${wide ? "whitespace-nowrap text-right tabular-nums" : ""} ${i < t.head.length - 2 ? "pr-3 sm:pr-5" : ""}`}>{c}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default async function ArticlePage({ params }: Props) {
  const g = articleBy((await params).slug);
  if (!g) notFound();
  const plan = g.shop ? getProduct(g.shop) : undefined;
  const more = articlesIn(g.section).filter((x) => x.slug !== g.slug).slice(0, 4);
  const shopAfter = Math.min(2, g.sections.length - 1);
  const hasAds = !!g.ads && liveAds(g.ads.placement).length > 0;
  // Pieces for trainers swap the client-facing extras (town links, New Year sign-up) for the trainer offer.
  const forTrainers = isForTrainers(g);

  return (
    <>
      <article>
        <header className="mx-auto max-w-5xl px-4 pt-8 sm:pt-10">
          <Breadcrumbs items={[{ name: "Articles", href: "/articles" }, { name: sectionName(g.section), href: `/articles#${g.section}` }]} className="mb-6" />
          {g.status === "draft" && (
            <p className="mb-5 border-l-4 border-accent bg-zap px-4 py-2 text-sm font-semibold">Draft. Only visible on preview links, not on the live site.</p>
          )}
          {isScheduled(g) && (
            <p className="mb-5 border-l-4 border-accent bg-zap px-4 py-2 text-sm font-semibold">Scheduled. Goes live on the site on {dateLabel(g.published)}. Until then it only shows on preview links.</p>
          )}
          <Link href={`/articles#${g.section}`} className="chip">{sectionName(g.section)}</Link>
          <h1 className="display mt-4 max-w-4xl text-4xl sm:text-6xl">{g.headline}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted sm:text-xl">{g.summary}</p>
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-y border-line py-3 text-sm text-muted tabular-nums">
            <span className="font-semibold text-ink">By the {SITE_NAME} team, edited by <Link href="/about#ed" className="underline decoration-line underline-offset-2 hover:text-accent">{EDITOR.name}</Link></span>
            <span>{dateLabel(g.published)}</span>
            {g.updated !== g.published && <span>Updated {dateLabel(g.updated)}</span>}
            <span>{readingMinutes(g)} min read</span>
          </p>
          {hasAds && <AdNote className="mt-3 max-w-3xl" />}
        </header>

        <figure className="mx-auto mt-8 max-w-6xl sm:px-4">
          <div className="relative aspect-[16/10] overflow-hidden bg-soft sm:aspect-[2/1]">
            <Image src={`/articles/${g.slug}.jpg`} alt={g.photo.alt} fill priority sizes="(min-width: 1152px) 1120px, 100vw" className="object-cover" />
          </div>
          <figcaption className="mt-2 px-4 text-xs text-muted sm:px-0">
            Photo: <a href={g.photo.source} rel="nofollow noopener" target="_blank" className="underline hover:text-ink">{g.photo.credit} on Unsplash</a>
          </figcaption>
        </figure>

        <div className="mx-auto mt-10 grid max-w-5xl gap-x-14 px-4 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="min-w-0 max-w-[68ch]">
            {/* The short version: three takeaways for skimmers, each one already said in the piece. */}
            <section aria-label="The short version" className="border-t-4 border-ink pt-4">
              <p className="eyebrow">The short version</p>
              <ol className="mt-2">
                {g.quick.map((q, i) => (
                  <li key={i} className="flex gap-4 border-b border-line py-3 font-semibold leading-snug">
                    <span className="w-6 shrink-0 text-sm font-bold tabular-nums text-accent">{pad(i)}</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="mt-10 space-y-10 text-[17px] leading-[1.75]">
              {g.sections.map((s, i) => (
                <Fragment key={s.heading}>
                  <section id={`part-${i + 1}`} className="scroll-mt-20">
                    <h2 className="display text-2xl sm:text-[1.75rem]">{s.heading}</h2>
                    {s.body.map((p, j) => (
                      <p key={j} className={`mt-4 ${i === 0 && j === 0 ? "first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:text-[4.2rem] first-letter:font-bold first-letter:leading-[0.8] first-letter:text-accent" : ""}`}>{p}</p>
                    ))}
                    {s.table && <SectionTable t={s.table} />}
                  </section>
                  {g.callout && g.callout.at === i && (
                    <aside className="grid items-end gap-x-6 gap-y-2 border-y-2 border-ink py-6 sm:grid-cols-[auto_minmax(0,1fr)]">
                      <p className="display text-7xl text-accent sm:text-8xl">{g.callout.big}</p>
                      <p className="pb-2 text-lg font-semibold leading-snug">{g.callout.text}</p>
                    </aside>
                  )}
                  {hasAds && g.ads!.at === i && <AdRows placement={g.ads!.placement} />}
                  {plan && i === shopAfter && (
                    <aside className="border-l-4 border-accent bg-soft px-5 py-4">
                      <p className="eyebrow text-accent">From the shop</p>
                      <p className="mt-1.5 font-semibold leading-snug">
                        {plan.includes
                          ? <>All five of our printable plans in one go: “{plan.name}” is {formatPrice(plan.price)}, and you can send it as a gift.</>
                          : <>Want something structured to follow? Our {plan.short.toLowerCase()}, “{plan.name}”, is {formatPrice(plan.price)}.</>}
                      </p>
                      <Link href={`/shop/${plan.slug}`} className="btn mt-2">{plan.includes ? "See the bundle" : "See the plan"}</Link>
                    </aside>
                  )}
                </Fragment>
              ))}
            </div>

            {g.mentions && <TrainerMentions {...g.mentions} />}

            {forTrainers && (
              <aside className="mt-12 border-t-4 border-ink pt-5">
                <p className="eyebrow text-accent">Are you a trainer?</p>
                <p className="display mt-2 text-2xl sm:text-3xl">Get found by people searching for a trainer near them.</p>
                <p className="mt-3 text-muted">
                  {SITE_NAME} lists independent trainers across the UK by town and specialism. A full profile adds your photos, video, reviews, prices and an enquiry form, for {ONLINE_PRICE_LABEL} a month with no contract. We build it for you.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href="/register" className="btn">See how it works</Link>
                  <Link href="/for-trainers#find" className="btn-ghost text-sm">Check if you’re listed</Link>
                </div>
              </aside>
            )}

            <p className="mt-12 border-t border-line pt-5 text-sm text-muted">
              {forTrainers
                ? "General information, not tax, legal or financial advice. Rules and thresholds change, so check GOV.UK or ask an accountant about your own situation."
                : "General guidance, not medical advice. If you have a health condition, are pregnant or have recently given birth, check with your GP or midwife before starting a new kind of exercise."}
            </p>
          </div>

          {/* Side rail on wide screens: the parts of the piece, then where to go next. */}
          <aside className="mt-12 lg:mt-0">
            <div className="lg:sticky lg:top-20">
              <p className="eyebrow border-b border-ink pb-3">In this piece</p>
              <ol className="hidden lg:block">
                {g.sections.map((s, i) => (
                  <li key={s.heading}>
                    <a href={`#part-${i + 1}`} className="flex gap-3 border-b border-line py-2.5 text-sm font-medium hover:text-accent">
                      <span className="w-5 shrink-0 font-bold tabular-nums text-accent">{pad(i)}</span>{s.heading}
                    </a>
                  </li>
                ))}
              </ol>
              <p className="eyebrow mt-8 border-b border-ink pb-3 lg:mt-10">{forTrainers ? "For trainers" : "Find someone"}</p>
              {g.related.map((r) => (
                <Link key={r.href} href={r.href} className="group flex items-center justify-between gap-3 border-b border-line py-3 text-sm font-semibold hover:border-accent hover:text-accent">
                  {r.label}<Arrow className="h-3.5 w-3.5 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
                </Link>
              ))}
            </div>
          </aside>
        </div>

        {more.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl px-4">
            <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-3">
              <h2 className="display text-2xl">More in {sectionName(g.section)}</h2>
              <Link href="/articles" className="btn-ghost text-sm">All articles</Link>
            </div>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {more.map((m) => (
                <li key={m.slug}>
                  <Link href={`/articles/${m.slug}`} className="group flex gap-4 border-b border-line py-4">
                    <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden bg-soft">
                      <Image src={`/articles/${m.slug}.jpg`} alt={m.photo.alt} fill sizes="96px" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                    </div>
                    <span className="font-bold leading-snug group-hover:text-accent">{m.headline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {!forTrainers && (
          <section className="mx-auto mt-16 max-w-5xl px-4">
            <TownLinks title="Find a personal trainer near you" />
          </section>
        )}
      </article>
      {!forTrainers && <div className="mt-16"><NewYearSignup /></div>}
      <div className="mt-16"><ArticleNextUp g={g} /></div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.headline,
          description: g.summary,
          image: { "@type": "ImageObject", url: abs(`/articles/${g.slug}.jpg`), width: 1800, height: 1125, caption: g.photo.alt, creditText: g.photo.credit },
          datePublished: g.published,
          dateModified: g.updated,
          articleSection: sectionName(g.section),
          mainEntityOfPage: abs(`/articles/${g.slug}`),
          author: { "@type": "Organization", "@id": abs("/#org"), name: SITE_NAME, url: abs("/") },
          editor: { "@type": "Person", name: LEGAL.entity ?? SITE_NAME, url: abs("/about#ed"), worksFor: { "@id": abs("/#org") } },
          publisher: { "@type": "Organization", name: SITE_NAME, url: abs("/") },
        }}
      />
    </>
  );
}
