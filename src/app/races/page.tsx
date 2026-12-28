import type { Metadata } from "next";
import { NewYearSignup } from "@/components/NewYearSignup";
import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PlanCover } from "@/components/PlanCover";
import { HyroxPromo } from "@/components/Hyrox";
import { RaceTable } from "@/components/RaceTable";
import { RacesNearMe } from "@/components/RacesNearMe";
import { RaceMap } from "@/components/RaceMap";
import { NextRaceCountdown } from "@/components/NextRaceCountdown";
import { RaceMonthStrip } from "@/components/RaceMonthStrip";
import { RACE_KINDS, hubColour, raceColour, raceKind } from "@/lib/raceColours";
import { formatPrice, getProduct } from "@/lib/products";
import { countdown, hasHalf, hubRaces, liveRaceHubs, mainYear, raceWhen, shortDate, startingSoon, upcomingDates, upcomingRaces } from "@/lib/races";
import { SITE_NAME, abs } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";

export const revalidate = 21600;

/** The year most of the listed races fall in, for the title. */
const year = () => mainYear(upcomingRaces()) ?? String(new Date().getFullYear());

export async function generateMetadata(): Promise<Metadata> {
  const n = upcomingRaces().length;
  return {
    title: `Find a race: UK running races ${year()}, from 10Ks to marathons`,
    description: `Find a running race in the UK: ${n} half marathons, marathons, 10Ks and 5Ks for ${year()}, with dates, races near you, a countdown for each and the Monday to start training.`,
    alternates: { canonical: "/races" },
    openGraph: { title: `Find a race: UK running races ${year()} | ${SITE_NAME}`, url: "/races" },
  };
}

export default function RacesPage() {
  const races = upcomingRaces();
  const soon = startingSoon();
  const next = races.find((r) => r.date);
  const types = liveRaceHubs("type");
  const places = liveRaceHubs("nation");
  const months = liveRaceHubs("month");
  const counties = liveRaceHubs("county");
  const holidays = liveRaceHubs("holiday");
  // The whole list is too long for one page, so it shows the next three months; later months have their own pages.
  const dates = upcomingDates();
  const allMonths = [...new Set(dates.map((r) => r.date!.slice(0, 7)))];
  const monthPages = Object.fromEntries(months.map((h) => [hubRaces(h)[0].date!.slice(0, 7), h]));
  const shownMonths = allMonths.filter((ym, i) => i < 3 || !monthPages[ym]);
  const laterMonths = allMonths.filter((ym) => !shownMonths.includes(ym));
  const monthLinks = Object.fromEntries(allMonths.map((ym) => [ym, shownMonths.includes(ym) ? `#m-${ym}` : `/races/${monthPages[ym].slug}`]));
  const plan = getProduct("first-half-marathon-plan")!;
  const bundle = getProduct("new-year-plan-bundle");
  const nations = [...new Set(races.map((r) => CITIES.find((c) => c.slug === r.town)?.nation).filter(Boolean))];
  const nearItems = races.flatMap((r) => {
    const t = CITIES.find((c) => c.slug === r.town);
    return t ? [{ slug: r.slug, name: r.name, when: raceWhen(r), distances: r.distances.join(", "), lat: t.lat, lng: t.lng }] : [];
  });

  // A summary list of links: the event data itself sits on each race's own page, which is what Google's event
  // listings read (they don't use pages that list many events).
  const events = races.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/races/${r.slug}`), name: r.name }));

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
                {races.length} UK road and trail races coming up: half marathons, marathons, 10Ks and trail runs across {nations.length > 3 ? "England, Scotland, Wales and Northern Ireland" : "the UK"}.
                Every race has its own page with the date, a countdown, the Monday to start a 12-week training plan, and running coaches and parkruns nearby.
              </p>
              <nav aria-label="Race types" className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
                {types.map((t) => (
                  <Link key={t.slug} href={`/races/${t.slug}`} style={{ borderColor: hubColour(t.slug) }} className="group inline-flex items-center gap-2 border-b-4 border-ink pb-1 font-bold transition hover:text-accent">
                    {t.name} <span className="text-sm font-semibold text-muted">{hubRaces(t).length}</span>
                  </Link>
                ))}
              </nav>
              <figure className="mt-8">
                <div className="relative aspect-[16/7] overflow-hidden bg-soft">
                  <Image src="/photos/race-crowd.jpg" alt="A crowd of runners in bright kit streams past the glass office towers of Canary Wharf in London during a road race" fill priority sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 100vw" className="object-cover object-[50%_72%] motion-safe:animate-[racepan_18s_ease-in-out_infinite_alternate]" />
                </div>
                <figcaption className="mt-2 text-xs text-muted">Runners passing Canary Wharf, London. Photo: <a href="https://unsplash.com/photos/runners-participate-in-a-marathon-on-a-city-street-8pNsZRjxtnw" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">Henry Ren on Unsplash</a></figcaption>
              </figure>
            </div>
            <div className="flex flex-col items-center lg:items-stretch">
              <div className="flex justify-center lg:justify-end">
                <RaceMap races={races} className="relative h-[18rem] sm:h-[26rem] lg:h-[27rem]" />
              </div>
              <div className="mt-6 grid w-full grid-cols-[4.5rem_minmax(0,1fr)] gap-5 bg-accent p-5 text-paper sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-7 sm:p-7">
                <Link href={`/shop/${plan.slug}`} className="block -rotate-3 transition hover:rotate-0" aria-label={`See the ${plan.short}`}>
                  <PlanCover p={plan} sizes="120px" eager className="border-paper/40 shadow-lg" />
                </Link>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c9d8f8]">Picked your race? Here’s how to finish it</p>
                  <h2 className="display mt-1.5 text-2xl leading-tight sm:text-3xl">The 12-week first half marathon plan</h2>
                  <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-[#dfe8fb]">
                    {plan.facts?.map((f) => <li key={f}><span aria-hidden className="mr-1.5 text-paper">/</span>{f}</li>)}
                  </ul>
                  <p className="mt-3 max-w-xl text-sm text-[#dfe8fb]">From regular 5K runner to half marathon finisher. Every race page tells you the Monday to start week 1.</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
                    <Link href={`/shop/${plan.slug}`} className="btn-light">Get the plan, {formatPrice(plan.price)}</Link>
                    {bundle && <Link href={`/shop/${bundle.slug}`} className="border-b-2 border-paper/50 pb-0.5 text-sm font-semibold hover:border-paper">Or all 5 plans for {formatPrice(bundle.price)}</Link>}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            {next && (
              <NextRaceCountdown slug={next.slug} name={next.name} when={raceWhen(next)} place={next.place} date={next.date!} colour={raceColour(next)} kind={RACE_KINDS.find((k) => k.kind === raceKind(next))!.label} plan={hasHalf(next) ? { href: `/shop/${plan.slug}`, label: `Train for it: 12-week plan, ${formatPrice(plan.price)}` } : undefined} />
            )}
            <RaceMonthStrip races={dates} hrefs={monthLinks} />
            <div className="space-y-8">
              <RacesNearMe races={nearItems} />
              {soon.length > 0 && (
                <div className="border-t-2 border-ink">
                  <p className="eyebrow mt-3 text-accent">Time to start training</p>
                  <ul className="mt-2">
                    {soon.slice(0, 4).map((r) => {
                      const c = countdown(r)!;
                      return (
                        <li key={`${r.slug}-${r.date}`}>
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

      <section id="all-races" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12">
        {(places.length > 0 || months.length > 0) && (
          <nav aria-label="Races by place and month" className="mb-10 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span className="text-muted">Browse:</span>
            <Link href="/races/this-weekend" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">This weekend</Link>
            {[...holidays, ...places, ...months].map((h) => (
              <Link key={h.slug} href={`/races/${h.slug}`} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">{h.name}</Link>
            ))}
            {counties.length > 0 && <a href="#counties" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">By county</a>}
          </nav>
        )}
        <RaceTable races={dates.filter((r) => shownMonths.includes(r.date!.slice(0, 7)))} />
        {laterMonths.length > 0 && (
          <div className="mt-12">
            <h2 className="display text-3xl">Later months</h2>
            <ul className="mt-4 grid gap-x-10 border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
              {laterMonths.map((ym) => (
                <li key={ym}><Link href={monthLinks[ym]} className="flex justify-between gap-4 border-b border-line py-2 font-semibold hover:text-accent"><span>{monthPages[ym].name}</span><span className="text-sm font-normal text-muted">{hubRaces(monthPages[ym]).length}</span></Link></li>
              ))}
            </ul>
          </div>
        )}
        {counties.length > 0 && (
          <div id="counties" className="mt-12 scroll-mt-24">
            <h2 className="display text-3xl">Races by county</h2>
            <ul className="mt-4 grid gap-x-10 border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
              {counties.map((h) => (
                <li key={h.slug}><Link href={`/races/${h.slug}`} className="flex justify-between gap-4 border-b border-line py-2 font-semibold hover:text-accent"><span>{h.name}</span><span className="text-sm font-normal text-muted">{hubRaces(h).length}</span></Link></li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-y-2 border-ink py-6">
          <div>
            <h2 className="display text-2xl">Organise a race?</h2>
            <p className="mt-1 max-w-xl text-muted">List it here for free. Send us the date and your entry page, and we’ll check it and add it.</p>
          </div>
          <Link href="/races/add" className="btn">List your race</Link>
        </div>
      </section>

      <HyroxPromo />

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
