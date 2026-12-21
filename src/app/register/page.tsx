import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/brand";
import { CONTACT_EMAIL, ROSTRA_URL } from "@/lib/site";
import { ONLINE_PRICE_LABEL } from "@/lib/stripe";
import { CITIES } from "@/lib/taxonomy";
import { ukCounts } from "@/lib/stats";
import { getAdminDb } from "@/lib/admin-db";
import { articlesIn } from "@/lib/articles";
import { JsonLd } from "@/components/JsonLd";
import { abs } from "@/lib/site";

const PRICE = ONLINE_PRICE_LABEL;

export const metadata: Metadata = {
  // Written for what trainers type into Google: listing, advertising and getting clients for a PT business.
  title: { absolute: `Advertise your personal training business: get listed on ${BRAND.name}` },
  description: `List and advertise your personal training business on ${BRAND.name}, the UK personal trainer directory. A full profile with photos, video, reviews, prices and an enquiry form is ${PRICE} a month. We build it. No contract.`,
  alternates: { canonical: "/register" },
};

// What's on a paid page, in the order a client would notice it. Kept in step with /profile-terms ("What you get").
const INCLUDED: { title: string; body: string }[] = [
  { title: "Your photos", body: "A proper gallery of you, your space and your sessions, in place of the initials card." },
  { title: "Video", body: "Show how you coach. We play it straight from your YouTube or Vimeo." },
  { title: "Client reviews", body: "Send us the reviews you already have. They sit alongside any left on our site, clearly labelled." },
  { title: "Your prices", body: "Sessions, packages, blocks. Shown with the date you last confirmed them." },
  { title: "An enquiry form", body: "Replaces the plain website link, so people can message you from your page. Enquiries come to your inbox." },
  { title: "Workouts and more about you", body: "Sample workouts, your story, your services, and whether you’re taking new clients." },
  { title: "Just you on the page", body: "No shop advert and no list of other nearby trainers on your profile." },
];

const STEPS: { title: string; body: string }[] = [
  { title: "Subscribe", body: `${PRICE} a month by card, through Stripe. Tell us your business name and town.` },
  { title: "We get in touch", body: "Within a working day or two, to ask what you’d like on your page." },
  { title: "We build it", body: "Usually live within 5 working days, and we keep it up to date whenever you send changes." },
];

// `text` is the plain answer used in the FAQ markup for Google. Keep it saying the same as `a`.
const FAQS: { q: string; a: React.ReactNode; text?: string }[] = [
  { q: "Who can be listed?", a: "Self-employed personal trainers, Pilates and yoga instructors, small studios, bootcamps, pre and postnatal specialists and online coaches anywhere in the UK." },
  { q: "Is it free to be listed?", a: <>Yes. We list independent trainers for free from public business information, and free listings stay free. A full profile, with your photos, video, reviews, prices and an enquiry form, is {PRICE} a month. <Link href="/how-we-list" className="font-semibold underline">How we list trainers</Link>.</>, text: `Yes. We list independent trainers for free from public business information, and free listings stay free. A full profile, with your photos, video, reviews, prices and an enquiry form, is ${PRICE} a month.` },
  { q: "Will it help people find me on Google?", a: "Your page is a page of its own with your name, town and specialisms, and it appears on the town and specialism pages people browse. We can't promise a place in Google's results (nobody honestly can), but a full profile gives people searching for a trainer near them more reasons to get in touch." },
  { q: "Do I need to log in or learn anything?", a: "No. It’s a personal service. You send us photos, links and words by email, and we do the rest." },
  { q: "I’m already listed. What happens to my listing?", a: "It becomes your full profile, at the same address. Nothing is lost." },
  { q: "I’m not listed yet. Can I still join?", a: "Yes. We’ll create your listing and your profile together." },
  { q: "Is there a contract?", text: `No minimum term. Email ${CONTACT_EMAIL} to cancel and you won’t be charged again.`, a: <>No minimum term. Email <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> to cancel and you won’t be charged again.</> },
  { q: "What if I don’t want to pay?", a: "That’s fine. Free listings stay free, for good." },
  { q: "Can you help with bookings and payments too?", text: `For that there’s Rostra, our sister app for personal trainers. It runs your diary, client payments, programmes and invoices from your phone, and a full ${BRAND.name} profile is included with a Rostra subscription.`, a: <>For that there’s <a className="font-semibold underline" href={ROSTRA_URL}>Rostra, our sister app for personal trainers</a>. It runs your diary, client payments, programmes and invoices from your phone, and a full {BRAND.name} profile is included with a Rostra subscription, so you don’t pay for it separately.</> },
];

// A trainer who clicked "Upgrade it" on their own listing arrives as /register?listing=<slug>, so their payment is
// linked to that listing without them typing anything.
async function listingFor(slug: string | undefined) {
  const db = slug ? getAdminDb() : null;
  if (!db || !slug) return null;
  const { data } = await db.from("trainers").select("slug, name, is_paid").eq("slug", slug.slice(0, 160)).neq("status", "removed").maybeSingle();
  const t = data as { slug: string; name: string; is_paid: boolean } | null;
  return t && !t.is_paid ? t : null;
}

export default async function Register({ searchParams }: { searchParams: Promise<{ listing?: string | string[] }> }) {
  const { listing: raw } = await searchParams;
  const [uk, mine] = await Promise.all([
    ukCounts().catch(() => ({ total: 0 })),
    listingFor(typeof raw === "string" ? raw : undefined).catch(() => null),
  ]);
  const guides = articlesIn("for-trainers");
  const start = mine ? `/register/start?listing=${encodeURIComponent(mine.slug)}` : "/register/start";
  return (
    <>
      <section className="border-b border-line bg-soft">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-accent">For personal trainers: get listed and get clients</p>
            <h1 className="display mt-3 text-5xl sm:text-6xl">Make your page work as hard as you do.</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              A full {BRAND.name} profile with your photos, video, reviews and prices, and a form that sends enquiries
              straight to you. We build it and keep it fresh. You keep training.
            </p>
          </div>
          <div className="border-t-4 border-ink pt-5">
            <p className="flex items-baseline gap-2">
              <span className="display text-6xl tabular-nums">{PRICE}</span>
              <span className="font-semibold">a month</span>
            </p>
            <p className="mt-2 text-sm text-muted">No contract. Cancel any time. No VAT added.</p>
            {mine && (
              <p className="mt-4 border-l-4 border-accent pl-3 text-sm">
                Upgrading <Link href={`/trainers/${mine.slug}`} className="font-semibold underline">{mine.name}</Link>. Your payment is linked to this listing.
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={start} className="btn text-base" rel="nofollow">Start your profile</a>
              <Link href="/example" className="btn-ghost text-sm">See an example page</Link>
            </div>
            <p className="mt-4 text-sm text-muted">
              Rather talk first? Email <a className="font-semibold text-ink underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="display text-3xl sm:text-4xl">What you get</h2>
            <p className="mt-3 text-muted">Everything below, added by us from whatever you send.</p>
          </div>
          <ol className="border-t border-ink">
            {INCLUDED.map((item, i) => (
              <li key={item.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line py-4 sm:grid-cols-[3rem_14rem_1fr]">
                <span className="pt-0.5 text-sm font-bold tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-bold">{item.title}</span>
                <span className="col-start-2 mt-1 text-sm text-muted sm:col-start-3 sm:mt-0">{item.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-soft">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="display text-3xl sm:text-4xl">How it works</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-4 border-accent pt-4">
                <p className="text-sm font-bold tabular-nums text-muted">Step {i + 1}</p>
                <p className="display mt-1 text-2xl">{s.title}</p>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Good to know</h2>
            {uk.total > 0 && (
              <p className="mt-3 text-muted">
                <span className="font-bold tabular-nums text-ink">{uk.total.toLocaleString("en-GB")}</span> trainers listed across{" "}
                <span className="font-bold tabular-nums text-ink">{CITIES.length}</span> UK towns and cities.
              </p>
            )}
          </div>
          <dl className="border-t border-ink">
            {FAQS.map((f) => (
              <div key={f.q} className="border-b border-line py-4">
                <dt className="font-bold">{f.q}</dt>
                <dd className="mt-1 text-sm text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="border-t border-line bg-soft">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="display text-3xl sm:text-4xl">Guides for trainers</h2>
              <p className="mt-3 text-muted">Free, plain-English help with the business side of personal training.</p>
            </div>
            <ul className="border-t border-ink">
              {guides.map((g) => (
                <li key={g.slug} className="border-b border-line">
                  <Link href={`/articles/${g.slug}`} className="block py-4 hover:text-accent">
                    <span className="font-bold">{g.headline}</span>
                    <span className="mt-1 block text-sm text-muted">{g.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          url: abs("/register"),
          mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.text ?? (typeof f.a === "string" ? f.a : f.q) } })),
        }}
      />

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
          <p className="display text-3xl">{PRICE} a month. Cancel any time.</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <a href={start} className="btn text-base" rel="nofollow">Start your profile</a>
            <Link href="/profile-terms" className="btn-ghost no-arrow text-sm">Profile terms</Link>
          </div>
        </div>
      </section>
    </>
  );
}
