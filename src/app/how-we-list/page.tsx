import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { BRAND } from "@/brand";
import { CONTACT_EMAIL, abs } from "@/lib/site";
import { LEGAL } from "@/lib/legal";
import { CITIES } from "@/lib/taxonomy";
import { TOWN_RADIUS } from "@/lib/topics";
import { ukCounts } from "@/lib/stats";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "How we find and check listings",
  description: `Where ${BRAND.name}’s trainer listings come from, what we check before a trainer goes live, what we never show, and how any trainer can correct or remove their listing.`,
  alternates: { canonical: "/how-we-list" },
};

// Each step is a plain description of how listings are actually made. Keep it true: change the page when the process changes.
const STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: "We look for independent trainers",
    body: "Self-employed personal trainers, Pilates and yoga instructors, small studios, bootcamps, pre and postnatal specialists and online coaches. We don’t list big gym chains: their own websites already cover them.",
  },
  {
    title: "We start from public business information",
    body: "Trainers’ own websites, public business directories and the Companies House register. We never copy anything from Facebook or Instagram, and trainers who only have a social media page aren’t listed unless they ask to be.",
  },
  {
    title: "We check the trainer’s own website",
    body: "Before a listing goes live we open the trainer’s website to check it works, that they really offer personal training or classes, and where they’re based. Dead websites, big gyms and businesses that aren’t about training are left out.",
  },
  {
    title: "We write the listing in our own words",
    body: "The short description, specialisms and the ways they train (in person, online, home visits) come from what the trainer says on their own site. We don’t copy their text or use their photos, so free listings show an initials card instead of a picture.",
  },
  {
    title: "We put them on the map",
    body: `Each trainer is placed by the town or postcode area they give. Town pages list everyone within ${TOWN_RADIUS} miles, nearest first, and every trainer appears on the page of the town closest to them.`,
  },
  {
    title: "We leave out what we can’t check",
    body: "No prices, offers or “free first session” claims, because those change and we can’t check them. Years of experience only appear when the trainer states them, and show as the year they started.",
  },
];

const PROMISES: { title: string; body: React.ReactNode }[] = [
  { title: "Nobody pays to rank higher", body: "Search results and town pages are ordered by distance. Free listings stay free for good." },
  { title: "Paid profiles are the trainer’s own words", body: <>Trainers can pay for a full page with photos, video and an enquiry form. What’s on it comes from the trainer, and reviews they send us are labelled as supplied by the trainer. <Link href="/register" className="font-semibold text-ink underline">How full profiles work</Link>.</> },
  { title: "Reviews are read first", body: "Every review is checked before it goes live. We don’t write reviews and don’t accept payment for them." },
  { title: "Trainers stay in control", body: <>Any trainer can ask us to correct or remove their listing at any time, and we do it. <Link href="/remove" className="font-semibold text-ink underline">Request a change</Link>.</> },
];

export default async function HowWeList() {
  const uk = await ukCounts().catch(() => ({ total: 0 }));
  return (
    <>
      <section className="border-b border-line bg-soft">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <Breadcrumbs items={[{ name: "About", href: "/about" }, { name: "How we list trainers", href: "/how-we-list" }]} className="mb-6" />
          <p className="eyebrow text-accent">How {BRAND.name} works</p>
          <h1 className="display mt-3 max-w-4xl text-5xl sm:text-6xl">How we find and check listings</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            {uk.total > 0 ? `${uk.total.toLocaleString("en-GB")} independent trainers in ${CITIES.length} towns and cities, ` : ""}
            each one checked by hand against their own website before it goes live. Here’s exactly how a listing is made, and what we won’t do.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2 className="display text-3xl sm:text-4xl">From website to listing</h2>
          <ol className="border-t border-ink">
            {STEPS.map((item, i) => (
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
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[1fr_2fr]">
          <h2 className="display text-3xl sm:text-4xl">What we promise</h2>
          <dl className="border-t border-ink">
            {PROMISES.map((p) => (
              <div key={p.title} className="border-b border-line py-4">
                <dt className="font-bold">{p.title}</dt>
                <dd className="mt-1 text-sm text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2 className="display text-3xl sm:text-4xl">Your data</h2>
          <div className="border-t border-ink pt-4 text-muted">
            <p>
              Listings only use business details trainers already publish themselves. We explain what we hold, why, and your rights in our{" "}
              <Link href="/privacy" className="font-semibold text-ink underline">privacy notice</Link>.
            </p>
            <p className="mt-4">
              {BRAND.name} is run by {LEGAL.entity}. Spotted a mistake, or a trainer we’ve missed? Email{" "}
              <a className="font-semibold text-ink underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. A real person reads every message.{" "}
              <Link href="/about" className="font-semibold text-ink underline">More about us</Link>.
            </p>
          </div>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: "How we find and check listings", url: abs("/how-we-list"), publisher: { "@id": abs("/#org") } }} />
    </>
  );
}
