import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlanCover } from "@/components/PlanCover";
import { FreeSample } from "@/components/FreeSample";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BuyForm } from "@/components/BuyForm";
import { ADDON_PRICE, BUNDLE, GIFT_LIMITS, PLANS, PRODUCTS, PLANS_TOTAL, addonFor, formatPrice, getProduct } from "@/lib/products";
import { SITE_NAME, abs } from "@/lib/site";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const image = { url: `/shop/${p.slug}-cover.jpg`, alt: `Cover of the ${SITE_NAME} ${p.short.toLowerCase()}` };
  return {
    title: p.seoTitle,
    description: p.metaDescription,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: `${p.seoTitle} | ${SITE_NAME}`, description: p.metaDescription, url: `/shop/${p.slug}`, images: [image] },
    twitter: { card: "summary_large_image", title: p.seoTitle, description: p.metaDescription, images: [image.url] },
  };
}

const HOW_TO_GET = {
  q: "How do I get it?",
  a: "Pay securely with Stripe and the PDF downloads straight away. You also get a receipt email with a link to download it again. Plans are for UK customers only.",
};

const ERRORS: Record<string, string> = {
  uk: "Sorry, our plans are only available to UK customers.",
  consent: "Please tick the box to confirm you’d like your download straight away.",
  "not-ready": "Checkout isn’t switched on just yet. Please check back soon.",
  stripe: "Sorry, we couldn’t start checkout. Please try again in a moment.",
  gift: "Please add the name of the person the gift is for.",
};

export default async function ProductPage({ params, searchParams }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const { error } = await searchParams;
  const others = PLANS.filter((x) => x.slug !== p.slug).slice(0, 3);
  const addon = addonFor(p.slug);
  const isBundle = !!p.includes;
  const inBundle = p.includes?.map((s) => getProduct(s)!) ?? [];
  // Product data for Google: our own price, so it is verifiable. Digital download, UK buyers only.
  const url = abs(`/shop/${p.slug}`);
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: `${p.name}: ${p.short} (PDF)`,
    description: p.metaDescription,
    sku: p.slug,
    image: p.includes
      ? [abs(`/shop/${p.slug}-cover.jpg`), ...p.includes.map((s) => abs(`/shop/${s}-cover.jpg`))]
      : [abs(`/shop/${p.slug}-cover.jpg`), abs(`/shop/previews/${p.slug}-1.jpg`), abs(`/shop/previews/${p.slug}-2.jpg`)],
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url,
      price: (p.price / 100).toFixed(2),
      priceCurrency: "GBP",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      eligibleRegion: { "@type": "Country", name: "GB" },
      seller: { "@type": "Organization", name: SITE_NAME, url: abs("/") },
      // An instant download: nothing is posted, so delivery is free and same-day.
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "GBP" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
        },
      },
    },
  };
  const faqs = [...p.faqs, HOW_TO_GET];
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <JsonLd data={product} />
      <JsonLd data={faq} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <Breadcrumbs items={[{ name: "Training plans", href: "/shop" }, { name: p.short, href: `/shop/${p.slug}` }]} />
        <div className="mt-6 grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            <div className="bg-soft p-8">
              <PlanCover p={p} className="mx-auto max-w-sm" sizes="384px" eager />
            </div>
            {isBundle ? (
              <div className="mt-4">
                <p className="eyebrow text-muted">The five plans inside</p>
                <ul className="mt-3 border-t border-line">
                  {inBundle.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/shop/${b.slug}`} className="group flex items-center gap-4 border-b border-line py-2.5">
                        <div className="w-10 shrink-0"><PlanCover p={b} sizes="40px" /></div>
                        <span className="min-w-0 flex-1 font-semibold group-hover:text-accent">{b.name}</span>
                        <span className="text-sm text-muted line-through">{formatPrice(b.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
            <div className="mt-4">
                <p className="eyebrow text-muted">A look inside</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {[1, 2].map((n) => (
                    <a key={n} href={`/shop/previews/${p.slug}-${n}.jpg`} target="_blank" className="group relative block overflow-hidden border border-line bg-paper">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/shop/previews/${p.slug}-${n}.jpg`} alt={`Inside page ${n} of the ${p.short}, partly blurred`} width={794} height={1123} loading="lazy" className="h-auto w-full transition group-hover:scale-[1.02]" />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-paper via-paper/80 to-transparent px-3 pb-3 pt-10 text-center text-xs font-semibold">Full page in the PDF</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div>
            <p className="eyebrow text-accent">{p.short} · printable PDF{isBundle ? "s" : ""}</p>
            <h1 className="display mt-3 text-4xl sm:text-5xl">{p.name}</h1>
            <p className="mt-4 text-lg text-muted">{p.description}</p>
            <ul className="mt-5 grid grid-cols-2 border-t border-line text-sm sm:grid-cols-4">
              {p.facts.map((f) => (
                <li key={f} className="border-b border-line py-2.5 pr-3 font-semibold">{f}</li>
              ))}
            </ul>
            <div className="mt-6 border border-line p-6">
              <p className="eyebrow text-muted">What’s inside</p>
              <ul className="mt-3 space-y-2">
                {p.inside.map((i) => (
                  <li key={i} className="flex gap-3"><span className="text-accent">✓</span><span>{i}</span></li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">{p.pages} pages · {p.level} · Printable A4 PDF</p>
            </div>

            <BuyForm
              slug={p.slug}
              price={p.price}
              error={error ? ERRORS[error] : undefined}
              limits={GIFT_LIMITS}
              addon={addon && { slug: addon.slug, name: addon.name, short: addon.short, usual: formatPrice(addon.price), price: formatPrice(ADDON_PRICE), pence: ADDON_PRICE }}
            />

            {isBundle ? (
              <p className="mt-6 text-sm text-muted">Want to see inside first? Each plan’s page has free sample pages.</p>
            ) : (
              <>
                <Link href={`/shop/${BUNDLE.slug}`} className="group mt-6 flex items-center gap-4 border border-line p-4 transition hover:border-ink">
                  <div className="w-14 shrink-0"><PlanCover p={BUNDLE} sizes="56px" /></div>
                  <div className="min-w-0">
                    <p className="font-semibold group-hover:text-accent">Or get all five plans for {formatPrice(BUNDLE.price)}</p>
                    <p className="text-sm text-muted">The New Year starter bundle, instead of {formatPrice(PLANS_TOTAL)} separately. Can be sent as a gift.</p>
                  </div>
                </Link>
                <div className="mt-6"><FreeSample slug={p.slug} name={`the ${p.short.toLowerCase()}`} /></div>
              </>
            )}

            <div className="mt-6 bg-accent p-6 text-paper">
              <p className="display text-2xl">Want a plan built around you?</p>
              <p className="mt-1 text-paper/80">Use this plan to build the habit, then find a local personal trainer to take you further.</p>
              <Link href={p.goal ? `/specialisms/${p.goal}` : "/trainers"} className="btn-light mt-4">Find a local PT</Link>
            </div>
            <p className="mt-4 text-xs text-muted">General fitness information only, not medical advice. Check with your GP before starting a new exercise programme if you have a health condition, are pregnant or have recently given birth.</p>
          </div>
        </div>
      </div>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 md:grid-cols-2">
          <div>
            <h2 className="display text-3xl">Is this plan for you?</h2>
            <ul className="mt-4 border-t border-line">
              {p.forWho.map((w) => (
                <li key={w} className="flex gap-3 border-b border-line py-3"><span className="text-accent">✓</span><span>{w}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="display text-3xl">How the plan works</h2>
            {p.howItWorks.map((t) => (
              <p key={t} className="mt-4 text-muted">{t}</p>
            ))}
            {p.slug === "first-half-marathon-plan" && (
              <p className="mt-4 text-muted">
                Still choosing a race?{" "}
                <Link href="/races" className="underline decoration-line underline-offset-2 hover:text-accent">See the UK races we list</Link>.
              </p>
            )}
            {p.slug === "first-half-marathon-plan" && (
              <p className="mt-4 text-muted">
                Wondering what pace to aim for?{" "}
                <Link href="/tools/running-pace-calculator" className="underline decoration-line underline-offset-2 hover:text-accent">Try the free pace calculator</Link>.
              </p>
            )}
            {p.slug === "high-protein-guide" && (
              <p className="mt-4 text-muted">
                Not sure how much protein you need?{" "}
                <Link href="/tools/protein-calculator" className="underline decoration-line underline-offset-2 hover:text-accent">Work it out with the free protein calculator</Link>.
              </p>
            )}
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-14">
          <h2 className="display text-3xl">Questions about the {p.short.toLowerCase()}</h2>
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

      <section className="border-t border-line bg-soft">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="display text-3xl">More plans</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {others.map((o) => (
              <Link key={o.slug} href={`/shop/${o.slug}`} className="group flex items-center gap-4 bg-paper p-4 transition hover:-translate-y-0.5">
                <div className="w-20 shrink-0"><PlanCover p={o} className="" sizes="80px" /></div>
                <div className="min-w-0">
                  <p className="font-semibold group-hover:text-accent">{o.name}</p>
                  <p className="text-sm text-muted">{formatPrice(o.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
