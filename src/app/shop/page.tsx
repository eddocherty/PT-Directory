import type { Metadata } from "next";
import { NewYearSignup } from "@/components/NewYearSignup";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { PlanCover } from "@/components/PlanCover";
import { BUNDLE, PLANS, PLANS_TOTAL, PRODUCTS, formatPrice } from "@/lib/products";
import { SITE_NAME, abs } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Printable training plans (PDF): gym, home, running and postnatal",
  description: `Printable PDF training plans from ${SITE_NAME}, from £5: an 8-week beginner gym plan, 8-week dumbbell-only home plan, 12-week first half marathon plan, 12-week postnatal plan and a high-protein eating guide.`,
  alternates: { canonical: "/shop" },
};

export default function Shop() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${SITE_NAME} training plans`,
          itemListElement: PRODUCTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.seoTitle, url: abs(`/shop/${p.slug}`) })),
        }}
      />
      <section className="relative overflow-hidden bg-soft">
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <h1 className="display text-5xl sm:text-7xl">
            Five easy to understand<br /><span className="text-accent">beginner plans</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Printable PDFs for the gym, the road and the kitchen. Follow one on your own, then find a local trainer when you want a programme made for you.
          </p>
          <ul className="mt-6 flex max-w-2xl flex-wrap gap-x-5 gap-y-1.5">
            <li className="chip-ink text-accent">Free sample pages of every plan</li>
            <li className="chip"><Link href="/match" className="underline decoration-line underline-offset-4 hover:text-accent">Not sure which? Take the 1-minute quiz</Link></li>
            <li className="chip">Instant PDF download</li>
            <li className="chip">Secure checkout with Stripe</li>
            <li className="chip">Print it or use it on your phone</li>
            <li className="chip">UK customers only</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {PLANS.map((p) => (
            <Link key={p.slug} href={`/shop/${p.slug}`} className="group flex min-w-0 flex-col">
              <div className="overflow-hidden bg-soft p-6 transition group-hover:bg-zap">
                <PlanCover p={p} className="mx-auto max-w-[15rem] transition group-hover:-translate-y-1" sizes="240px" />
              </div>
              <p className="eyebrow mt-4 text-muted">{p.short} · {p.pages} pages</p>
              <h2 className="display mt-1 text-2xl">{p.name}</h2>
              <p className="mt-1 text-sm text-muted">{p.description}</p>
              <p className="mt-3 flex items-center justify-between">
                <span className="text-lg font-semibold">{formatPrice(p.price)}</span>
                <span className="text-sm font-semibold text-accent"><span className="inline-flex items-center gap-1">Look inside, free sample <Arrow /></span></span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14">
        <Link href={`/shop/${BUNDLE.slug}`} className="group grid items-center gap-8 bg-zap p-6 sm:p-10 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
          <PlanCover p={BUNDLE} className="mx-auto max-w-[15rem] transition group-hover:-translate-y-1" sizes="240px" />
          <div>
            <p className="eyebrow text-accent">All five plans</p>
            <h2 className="display mt-2 text-3xl sm:text-5xl">{BUNDLE.name}</h2>
            <p className="mt-3 max-w-xl text-muted">Every plan in the shop as five printable PDFs, for {formatPrice(BUNDLE.price)} instead of {formatPrice(PLANS_TOTAL)}. Start with the one that fits now and keep the rest for later in the year.</p>
            <p className="mt-5 inline-flex items-center gap-2 text-lg font-semibold"><span className="border-b-4 border-accent">Get the bundle</span> <Arrow /></p>
          </div>
        </Link>
        <div className="mt-8 grid gap-4 border-y border-line py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <h2 className="display text-2xl sm:text-3xl">Giving a plan for Christmas?</h2>
            <p className="mt-1 max-w-2xl text-muted">Tick “send it as a gift” on any plan or the bundle and add their name and a message. The PDF opens with a gift page made out to them, ready to forward or print. It arrives instantly, so it works on Christmas Eve too.</p>
          </div>
        </div>
      </section>

      <div className="mb-14"><NewYearSignup /></div>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="flex flex-col items-start justify-between gap-6 bg-accent p-8 text-paper sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Want a plan made just for you?</h2>
            <p className="mt-2 max-w-xl text-paper/80">Independent personal trainers near you can build a programme around your goals, schedule and any niggles.</p>
          </div>
          <Link href="/trainers" className="btn-light shrink-0">Find a local PT</Link>
        </div>
        <p className="mt-6 text-xs text-muted">
          Our plans give general fitness and healthy-eating information only. They are not medical advice. See our <Link href="/shop/terms" className="underline">shop terms</Link>.
        </p>
      </section>
    </>
  );
}
