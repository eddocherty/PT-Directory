import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FestiveParkrunFinder, type FestiveRow } from "@/components/FestiveParkrunFinder";
import { JanuaryTowns } from "@/components/JanuaryLinks";
import { JsonLd } from "@/components/JsonLd";
import { CHECKED, CHRISTMAS, REGIONS, SPECIAL_EVENTS_URL, festiveCounts, festiveOver } from "@/lib/festive-parkruns";
import { FESTIVE_TOWN_MILES as TOWN_MILES, festiveRows } from "@/lib/festive-rows";
import { formatPrice, getProduct } from "@/lib/products";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 21600;

/** From Boxing Day, people searching are after New Year's Day, so the title leads with it. */
const pastChristmas = (now = new Date()) => now.toISOString().slice(0, 10) > CHRISTMAS;

const checkedLabel = new Date(`${CHECKED}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

export async function generateMetadata(): Promise<Metadata> {
  const n = festiveCounts();
  if (pastChristmas())
    return {
      title: `Which parkruns are on New Year's Day 2027? All ${n.newYear} near you`,
      description: `${n.newYear} UK parkruns are on for New Year's Day 2027 (Friday 1 January). Type your town or sort by distance, then check the start time on the event's page. Checked ${checkedLabel}.`,
      alternates: { canonical: "/christmas-parkruns" },
      openGraph: { title: `Is your parkrun on for New Year's Day? | ${SITE_NAME}`, url: "/christmas-parkruns", images: [{ url: "/photos/parkrun-finish-sign.jpg", width: 1800, height: 1500 }] },
    };
  return {
    // Search Console, Dec 2026: people search "christmas day parkruns 2026" and "christmas parkruns 2026 near me". The
    // title now starts with those words and fits in Google's width; the old question-style title was cut off.
    title: `Christmas Day parkruns 2026: all ${n.christmas} UK events, find yours near you`,
    description: `Is your parkrun on for Christmas Day 2026? ${n.christmas} UK events are confirmed, and ${n.newYear} on New Year's Day 2027. Type your town or sort by distance. Checked ${checkedLabel}.`,
    alternates: { canonical: "/christmas-parkruns" },
    openGraph: { title: `Is your parkrun on for Christmas Day? | ${SITE_NAME}`, url: "/christmas-parkruns", images: [{ url: "/photos/parkrun-finish-sign.jpg", width: 1800, height: 1500 }] },
  };
}

export default async function ChristmasParkrunsPage() {
  const n = festiveCounts();
  const over = festiveOver();
  const past = pastChristmas();
  const rows: FestiveRow[] = await festiveRows();
  const regionCounts = REGIONS.map((r) => ({ r, n: rows.filter((x) => x.region === r).length })).filter((x) => x.n);
  const bundle = getProduct("new-year-plan-bundle");

  const faqs = [
    {
      q: "Is there parkrun on Christmas Day 2026?",
      a: `Yes, at some events. Christmas Day 2026 is a Friday, and ${n.christmas} UK parkruns have told parkrun they are putting on a run that morning. Most events are not, so check the list above before you set off.`,
    },
    {
      q: "Is there parkrun on New Year's Day 2027?",
      a: `Yes. New Year's Day 2027 is also a Friday, and ${n.newYear} UK parkruns have said they will be on. ${n.both} of them are on for Christmas Day too.`,
    },
    {
      q: "Can you do two parkruns on New Year's Day?",
      a: "You can run more than one, but parkrun's special events page says only one result may be recorded on each additional parkrun day, so only one run will count towards your total.",
    },
    {
      q: "What time does Christmas Day parkrun start?",
      a: "It varies. Saturday parkruns start at 9am in England and Wales and 9.30am in Scotland and Northern Ireland, but teams can set a different time on Christmas Day and New Year's Day. Check the news page on your event's own website.",
    },
    {
      q: "Is Boxing Day parkrun on?",
      a: "Boxing Day 2026 falls on Saturday 26 December, and Saturday 2 January 2027 follows New Year's Day, so both are normal Saturday parkrun mornings. Your event's own page will say if a run is cancelled, for example because of ice.",
    },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "Christmas parkruns", href: "/christmas-parkruns" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <p className="eyebrow text-accent">Christmas Day 2026 and New Year’s Day 2027</p>
              <h1 className="display mt-3 text-4xl sm:text-6xl">Is your parkrun on for {past ? "New Year’s Day" : "Christmas Day"}?</h1>
              <p className="mt-5 max-w-2xl text-lg text-muted">
                {past
                  ? `${n.newYear} UK parkruns are on for New Year’s Day, after ${n.christmas} ran on Christmas morning.`
                  : `${n.christmas} UK parkruns are putting on a free 5k on Christmas morning, and ${n.newYear} are on for New Year’s Day.`}{" "}
                That still leaves most events off, so here is every one that has said yes, by region, with the nearest town and a way to find the closest to you.
              </p>
              <p className="mt-4 max-w-2xl text-sm">
                {past ? "Just want the New Year’s Day list?" : "Only after New Year’s Day?"} <Link href="/new-years-day-parkruns" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">See just the {n.newYear} New Year’s Day parkruns</Link>.{" "}
                Getting started in January? <Link href="/january-fitness" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Find trainers, Pilates and parkruns in your town</Link>.
              </p>
              {over && (
                <p className="mt-4 max-w-2xl border-l-4 border-accent pl-4 text-sm">
                  These were the 2026 to 2027 festive runs. Next year’s list will appear on parkrun’s special events page nearer Christmas.
                </p>
              )}
              <dl className="mt-8 grid max-w-2xl grid-cols-3 border-t-2 border-ink">
                {[
                  { k: "Christmas Day", sub: "Fri 25 Dec", v: n.christmas },
                  { k: "New Year’s Day", sub: "Fri 1 Jan", v: n.newYear },
                  { k: "Both days", sub: "Two runs", v: n.both },
                ].map((x) => (
                  <div key={x.k} className="flex flex-col justify-between border-r border-line py-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-4">
                    <dt className="text-sm font-semibold">{x.k}<span className="block text-xs font-normal text-muted">{x.sub}</span></dt>
                    <dd className="display mt-2 text-4xl tabular-nums sm:text-5xl">{x.v}</dd>
                  </div>
                ))}
              </dl>
              <nav aria-label="Regions" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <span className="text-muted">Jump to:</span>
                {regionCounts.map(({ r, n: c }) => (
                  <a key={r} href={`#${r.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">
                    {r} <span className="font-normal text-muted">{c}</span>
                  </a>
                ))}
              </nav>
            </div>
            <div>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden bg-soft">
                  <Image src="/photos/parkrun-finish-sign.jpg" alt="A bright yellow parkrun finish sign and a stack of orange cones beside the sea on a clear winter morning" fill priority sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw" className="object-cover object-[50%_40%]" />
                </div>
                <figcaption className="mt-2 text-xs text-muted">
                  Photo: <a href="https://unsplash.com/photos/finish-line-sign-with-orange-cones-by-water-te8tsT2jEek" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">C on Unsplash</a>
                </figcaption>
              </figure>
              <ul className="mt-6 border-t-2 border-ink text-sm">
                {[
                  { k: "Bring your barcode", v: "No barcode, no result, same as any Saturday." },
                  { k: "One result per day", v: "Run two on New Year’s Day and only one counts." },
                  { k: "Start times can change", v: "Check the event’s news page for the time." },
                  { k: "Boxing Day", v: "Saturday 26 Dec is a normal parkrun Saturday." },
                ].map((x) => (
                  <li key={x.k} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                    <span className="font-semibold">{x.k}</span>
                    <span className="text-right text-muted">{x.v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="list" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12">
        <FestiveParkrunFinder rows={rows} regions={REGIONS} />
        <p className="mt-10 max-w-3xl text-sm text-muted">
          From parkrun UK’s <a href={SPECIAL_EVENTS_URL} rel="noopener" target="_blank" className="underline decoration-line underline-offset-2 hover:text-accent">Christmas Day and New Year’s Day list</a>, checked on {checkedLabel}.
          Teams can still add or cancel a run, and ice or storms can stop one on the morning, so check your event’s own page before you go.
          “Trainers near” is the closest town we list within {TOWN_MILES} miles. LocalPT isn’t connected to parkrun.
        </p>
      </section>

      <JanuaryTowns />

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-accent">After the mince pies</p>
            <h2 className="display mt-3 text-3xl sm:text-4xl">Want 2027 to be the year it sticks?</h2>
            <p className="mt-4 max-w-xl text-muted">
              A Christmas parkrun is a brilliant start. If you want a plan, someone to keep you honest, or help getting from 5k to your first 10k or half,
              a local personal trainer or running coach can take it from here. Every town in the list links to the trainers we list there.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/specialisms/running" className="btn">Find a running coach</Link>
              <Link href="/trainers" className="btn-dark">Search all trainers</Link>
            </div>
            <p className="mt-6 text-sm text-muted">
              Fancy a proper race? <Link href="/new-years-day-races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">New Year’s Eve and New Year’s Day races</Link>. Picking a spring race? <Link href="/races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">See UK races for 2027</Link>, or read <Link href="/articles/how-parkrun-changed-saturday-mornings" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">how parkrun changed Saturday mornings</Link>.
            </p>
            {bundle && (
              <p className="mt-2 text-sm text-muted">
                Rather go it alone? <Link href={`/shop/${bundle.slug}`} className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">All five of our training plans for {formatPrice(bundle.price)}</Link>.
              </p>
            )}
          </div>
          <div>
            <h2 className="display text-2xl">Christmas and New Year parkrun questions</h2>
            <dl className="mt-4 border-t border-line">
              {faqs.map((f) => (
                <div key={f.q} className="border-b border-line py-4">
                  <dt className="font-semibold">{f.q}</dt>
                  <dd className="mt-1.5 text-muted">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
