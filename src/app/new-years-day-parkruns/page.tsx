import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FestiveParkrunFinder } from "@/components/FestiveParkrunFinder";
import { JanuaryTowns } from "@/components/JanuaryLinks";
import { JsonLd } from "@/components/JsonLd";
import { CHECKED, REGIONS, SPECIAL_EVENTS_URL, festiveCounts, festiveOver } from "@/lib/festive-parkruns";
import { FESTIVE_TOWN_MILES, festiveRows } from "@/lib/festive-rows";
import { formatPrice, getProduct } from "@/lib/products";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 21600;

const checkedLabel = new Date(`${CHECKED}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

const PHOTO = "/photos/winter-woodland-runners.jpg";

export async function generateMetadata(): Promise<Metadata> {
  const n = festiveCounts();
  return {
    // Search Console, Dec 2026: this page ranks 8-10 for "new year's day parkrun near me"-style searches. The title leads
    // with those words and the description answers the question straight away.
    title: `New Year's Day parkruns 2027 near me: all ${n.newYear} UK events on Fri 1 Jan`,
    description: `Is your parkrun on for New Year's Day? ${n.newYear} UK events run on Friday 1 January 2027. Type your town to find the nearest, see which junior events run, and what the one-result rule means for a parkrun double. Checked ${checkedLabel}.`,
    alternates: { canonical: "/new-years-day-parkruns" },
    openGraph: { title: `Which parkruns are on New Year's Day 2027? | ${SITE_NAME}`, url: "/new-years-day-parkruns", images: [{ url: PHOTO, width: 1800, height: 1125 }] },
  };
}

export default async function NewYearsDayParkrunsPage() {
  const n = festiveCounts();
  const over = festiveOver();
  const rows = (await festiveRows()).filter((r) => r.newYear);
  const juniors = rows.filter((r) => r.junior).length;
  const regionCounts = REGIONS.map((r) => ({ r, n: rows.filter((x) => x.region === r).length })).filter((x) => x.n);
  const bundle = getProduct("new-year-plan-bundle");

  const faqs = [
    {
      q: "Is there parkrun on New Year's Day 2027?",
      a: `Yes, at ${n.newYear} UK events. New Year's Day 2027 is a Friday, and these are the events that have told parkrun they will put on a run that morning. Most others are not, so check the list before you set off.`,
    },
    {
      q: "Can you do a parkrun double on New Year's Day?",
      a: "You can run two, but parkrun's special events page says only one result may be recorded on each additional parkrun day. So if you run two events on 1 January, only one counts towards your total. Many people still do two for fun.",
    },
    {
      q: "What time does New Year's Day parkrun start?",
      a: "It depends on the event. Saturday parkruns start at 9am in England and Wales and 9.30am in Scotland and Northern Ireland, but teams can pick a different time on New Year's Day. Check the news page on your event's own website.",
    },
    {
      q: "Is there junior parkrun on New Year's Day?",
      a: juniors
        ? `A few. ${juniors} junior ${juniors === 1 ? "event is" : "events are"} on the list for 1 January. Junior parkrun is 2k, for children aged 4 to 14.`
        : "None of the junior events had declared a New Year's Day run when we last checked. Junior parkrun is 2k, for children aged 4 to 14.",
    },
    {
      q: "Is parkrun on Saturday 2 January 2027?",
      a: "Yes, it's a normal parkrun Saturday, so you can run on New Year's Day and again the next morning. Your event's own page will say if a run is cancelled, for example because of ice.",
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
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "New Year’s Day parkruns", href: "/new-years-day-parkruns" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <p className="eyebrow text-accent">Friday 1 January 2027</p>
              <h1 className="display mt-3 text-4xl sm:text-6xl">Which parkruns are on for New Year’s Day?</h1>
              <p className="mt-5 max-w-2xl text-lg text-muted">
                {n.newYear} UK parkruns are putting on a free 5k on New Year’s morning. Here is every one that has said yes, by region,
                with the nearest town we list trainers in, and a button to sort them by distance from you.
              </p>
              {over && (
                <p className="mt-4 max-w-2xl border-l-4 border-accent pl-4 text-sm">
                  This was the list for New Year’s Day 2027. Next year’s will appear on parkrun’s special events page in December.
                </p>
              )}
              <dl className="mt-8 grid max-w-2xl grid-cols-3 border-t-2 border-ink">
                {[
                  { k: "New Year’s Day", sub: "Fri 1 Jan", v: n.newYear },
                  { k: "Also on 25 Dec", sub: "Both days", v: n.both },
                  { k: "Junior events", sub: "2k, ages 4 to 14", v: juniors },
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
                  <Image src={PHOTO} alt="Club runners in vests racing along a muddy woodland path past bare winter trees" fill priority sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="mt-2 text-xs text-muted">
                  Photo: <a href="https://unsplash.com/photos/runners-racing-on-muddy-woodland-trail-8Gr9mwtbPTg" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">Gabriel McCallin on Unsplash</a>
                </figcaption>
              </figure>
              <ul className="mt-6 border-t-2 border-ink text-sm">
                {[
                  { k: "Bring your barcode", v: "No barcode, no result, same as any Saturday." },
                  { k: "One result on the day", v: "Run two and only one counts." },
                  { k: "Start times can change", v: "Check the event’s news page for the time." },
                  { k: "Saturday 2 January", v: "A normal parkrun Saturday the next morning." },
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
        <FestiveParkrunFinder rows={rows} regions={REGIONS} only="newYear" />
        <p className="mt-10 max-w-3xl text-sm text-muted">
          From parkrun UK’s <a href={SPECIAL_EVENTS_URL} rel="noopener" target="_blank" className="underline decoration-line underline-offset-2 hover:text-accent">Christmas Day and New Year’s Day list</a>, checked on {checkedLabel}.
          Teams can still add or cancel a run, and ice or storms can stop one on the morning, so check your event’s own page before you go.
          “Trainers near” is the closest town we list within {FESTIVE_TOWN_MILES} miles. LocalPT isn’t connected to parkrun.
          Running on Christmas morning too? <Link href="/christmas-parkruns" className="underline decoration-line underline-offset-2 hover:text-accent">See the Christmas Day list</Link>.
        </p>
      </section>

      <JanuaryTowns />

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-accent">After the first 5k of the year</p>
            <h2 className="display mt-3 text-3xl sm:text-4xl">Make it more than one run</h2>
            <p className="mt-4 max-w-xl text-muted">
              New Year’s Day parkrun is a good way to start. If you want a plan for the weeks after, someone to keep you going, or help getting from 5k to your first 10k or half,
              a local personal trainer or running coach can take it from there. Every town in the list links to the trainers we list there.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/specialisms/running" className="btn">Find a running coach</Link>
              <Link href="/january-fitness" className="btn-dark">January fitness near you</Link>
            </div>
            <p className="mt-6 text-sm text-muted">
              Fancy a race instead? <Link href="/new-years-day-races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">New Year’s Eve and New Year’s Day races</Link>. Picking a spring race? <Link href="/races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">See UK races for 2027</Link>, or read <Link href="/articles/how-parkrun-changed-saturday-mornings" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">how parkrun changed Saturday mornings</Link>.
            </p>
            {bundle && (
              <p className="mt-2 text-sm text-muted">
                Rather go it alone? <Link href={`/shop/${bundle.slug}`} className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">All five of our training plans for {formatPrice(bundle.price)}</Link>.
              </p>
            )}
          </div>
          <div>
            <h2 className="display text-2xl">New Year’s Day parkrun questions</h2>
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
