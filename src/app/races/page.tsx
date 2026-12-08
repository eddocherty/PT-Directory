import type { Metadata } from "next";
import { NewYearSignup } from "@/components/NewYearSignup";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PlanCover } from "@/components/PlanCover";
import { RaceTable } from "@/components/RaceTable";
import { RacesNearMe } from "@/components/RacesNearMe";
import { formatPrice, getProduct } from "@/lib/products";
import { countdown, hubRaces, liveRaceHubs, raceWhen, shortDate, startingSoon, upcomingRaces } from "@/lib/races";
import { SITE_NAME, abs } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";

export const revalidate = 21600;

/** The year most of the listed races fall in, for the title. */
const year = () => upcomingRaces().find((r) => r.date)?.date?.slice(0, 4) ?? String(new Date().getFullYear());

export async function generateMetadata(): Promise<Metadata> {
  const n = upcomingRaces().length;
  return {
    title: `Find a race: UK running races ${year()}, from 10Ks to marathons`,
    description: `Find a running race in the UK: ${n} big half marathons, marathons and 10Ks for ${year()}, with dates, races near you, a countdown for each and the Monday to start training.`,
    alternates: { canonical: "/races" },
    openGraph: { title: `Find a race: UK running races ${year()} | ${SITE_NAME}`, url: "/races" },
  };
}

export default function RacesPage() {
  const races = upcomingRaces();
  const soon = startingSoon();
  const types = liveRaceHubs("type");
  const places = liveRaceHubs("nation");
  const months = liveRaceHubs("month");
  const plan = getProduct("first-half-marathon-plan")!;
  const nations = [...new Set(races.map((r) => CITIES.find((c) => c.slug === r.town)?.nation).filter(Boolean))];
  const nearItems = races.flatMap((r) => {
    const t = CITIES.find((c) => c.slug === r.town);
    return t ? [{ slug: r.slug, name: r.name, when: raceWhen(r), distances: r.distances.join(", "), lat: t.lat, lng: t.lng }] : [];
  });

  const events = races.filter((r) => r.date).map((r, i) => {
    const t = CITIES.find((c) => c.slug === r.town);
    return {
      "@type": "ListItem",
      position: i + 1,
      url: abs(`/races/${r.slug}`),
      item: {
        "@type": "SportsEvent",
        name: r.name,
        url: abs(`/races/${r.slug}`),
        startDate: r.date,
        sport: "Running",
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: r.place, address: { "@type": "PostalAddress", addressLocality: t?.name ?? r.place, addressCountry: "GB" } },
      },
    };
  });

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: `UK running races ${year()}`, itemListElement: events }} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <h1 className="display text-4xl sm:text-6xl">Find a running race in the UK</h1>
              <p className="mt-4 max-w-2xl text-lg text-muted">
                {races.length} big UK road races for {year()}: half marathons, marathons, 10Ks and 10-milers across {nations.length > 3 ? "England, Scotland, Wales and Northern Ireland" : "the UK"}.
                Every race has its own page with the date, a countdown, the Monday to start a 12-week training plan, and running coaches and parkruns nearby.
              </p>
              <nav aria-label="Race types" className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
                {types.map((t) => (
                  <Link key={t.slug} href={`/races/${t.slug}`} className="group inline-flex items-center gap-2 border-b-4 border-ink pb-1 font-bold hover:border-accent hover:text-accent">
                    {t.name} <span className="text-sm font-semibold text-muted">{hubRaces(t).length}</span>
                  </Link>
                ))}
              </nav>
            </div>
            <div className="space-y-8">
              <RacesNearMe races={nearItems} />
              {soon.length > 0 && (
                <div className="border-t-2 border-ink">
                  <p className="eyebrow mt-3 text-accent">Time to start training</p>
                  <ul className="mt-2">
                    {soon.slice(0, 4).map((r) => {
                      const c = countdown(r)!;
                      return (
                        <li key={r.slug}>
                          <Link href={`/races/${r.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                            <span className="min-w-0 font-semibold group-hover:text-accent">{r.name}</span>
                            <span className="whitespace-nowrap text-sm text-muted">Week 1 starts <strong className="text-ink">{shortDate(c.planStart)}</strong></span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        {(places.length > 0 || months.length > 0) && (
          <nav aria-label="Races by place and month" className="mb-10 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span className="text-muted">Browse:</span>
            {[...places, ...months].map((h) => (
              <Link key={h.slug} href={`/races/${h.slug}`} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">{h.name}</Link>
            ))}
          </nav>
        )}
        <RaceTable races={races} />
      </section>

      <div className="mb-14"><NewYearSignup /></div>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="grid items-center gap-8 bg-zap p-6 sm:p-10 md:grid-cols-[10rem_minmax(0,1fr)]">
          <Link href={`/shop/${plan.slug}`} className="block w-32 sm:w-40"><PlanCover p={plan} sizes="160px" /></Link>
          <div>
            <h2 className="display text-3xl sm:text-4xl">Running your first half?</h2>
            <p className="mt-3 max-w-2xl text-muted">Our 12-week plan takes you from regular 5K runner to half marathon finisher: three runs and one short strength session a week, with race-week and race-morning checklists. Pick your race above, count back 12 weeks, and start.</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href={`/shop/${plan.slug}`} className="btn">Get the plan, {formatPrice(plan.price)}</Link>
              <Link href="/tools/running-pace-calculator" className="inline-flex items-center gap-2 border-b-4 border-ink pb-1 font-bold hover:border-accent hover:text-accent">Pace calculator <Arrow className="h-3.5 w-3.5" /></Link>
              <Link href="/tools/half-marathon-countdown" className="inline-flex items-center gap-2 border-b-4 border-ink pb-1 font-bold hover:border-accent hover:text-accent">Race not listed? Use the countdown <Arrow className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
