import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs } from "@/components/Faqs";
import { JsonLd } from "@/components/JsonLd";
import { RacesNearMe } from "@/components/RacesNearMe";
import { resultsFor } from "@/lib/race-results";
import { countyOf, liveRaceHubs, longDate, racesBetween, raceWhen, recentRaces, shortDate, ukToday, weekendDates, type Race } from "@/lib/races";
import { SITE_NAME, abs, fitTitle } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";

// Hourly, so the page has moved on to the next weekend by Monday morning.
export const revalidate = 3600;

const PATH = "/races/this-weekend";
const townOf = (r: Race) => CITIES.find((c) => c.slug === r.town);
const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));
const dayMonth = (iso: string) => longDate(iso).split(" ").slice(1, 3).join(" ");
/** "2 and 3 January", or "30 January and 1 February" across a month end. */
const span = (sat: string, sun: string) => (sat.slice(0, 7) === sun.slice(0, 7) ? `${Number(sat.slice(8))} and ${dayMonth(sun)}` : `${dayMonth(sat)} and ${dayMonth(sun)}`);

export async function generateMetadata(): Promise<Metadata> {
  const { sat, sun } = weekendDates();
  const races = racesBetween(sat, sun);
  const n = races.length;
  return {
    title: fitTitle(`Races this weekend near me: ${n} UK runs, ${span(sat, sun)}`, `Races this weekend: ${n} UK runs, ${span(sat, sun)}`),
    description: `${n ? `${n} UK running races on ${span(sat, sun)}${n > 2 ? `, including ${join(races.slice(0, 2).map((r) => r.name))}` : ""}` : `UK running races on ${span(sat, sun)}`}. Sort them by distance from you, or look ahead to next weekend.`,
    alternates: { canonical: PATH },
    openGraph: { title: `Running races this weekend | ${SITE_NAME}`, url: PATH, images: [{ url: "/photos/race-crowd.jpg" }] },
  };
}

function Races({ races }: { races: Race[] }) {
  return (
    <ul className="mt-4 max-w-4xl border-t-2 border-ink">
      {races.map((r) => {
        const t = townOf(r);
        return (
          <li key={`${r.slug}-${r.date}`} className="grid gap-x-6 gap-y-1 border-b border-line py-4 text-sm sm:grid-cols-[7rem_minmax(0,1fr)_auto]">
            <span className="tabular-nums text-muted">{shortDate(r.date!)}</span>
            <div className="min-w-0">
              <Link href={`/races/${r.slug}`} className="text-base font-semibold hover:text-accent">{r.name}</Link>
              <span className="block text-muted">{r.distances.join(", ")} · {r.place}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 sm:justify-end">
              <a href={r.url} rel="noopener" target="_blank" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Race website</a>
              {t && <Link href={`/locations/${t.slug}`} className="text-muted underline decoration-line underline-offset-4 hover:text-accent">Trainers near {t.name}</Link>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function WeekendRacesPage() {
  const { sat, sun } = weekendDates();
  const next = weekendDates(new Date(), 1);
  const races = racesBetween(sat, sun);
  const nextRaces = racesBetween(next.sat, next.sun);
  const today = ukToday();
  // Races between now and Saturday: New Year's Day, bank holidays, midweek 5Ks.
  const midweek = racesBetween(today, sat).filter((r) => r.date! < sat);
  const recent = recentRaces(new Date(), 9);
  const nearMe = [...midweek, ...races, ...nextRaces].flatMap((r) => {
    const t = townOf(r);
    return t ? [{ slug: r.slug, name: r.name, when: raceWhen(r), distances: r.distances.join(", "), lat: t.lat, lng: t.lng }] : [];
  });
  const counties = [...new Set(races.map(countyOf).filter(Boolean) as string[])].sort();
  const months = liveRaceHubs("month").slice(0, 4);
  const holidays = liveRaceHubs("holiday");
  const by = (re: RegExp) => races.filter((r) => r.distances.some((d) => re.test(d)));

  const faqs = [
    ...(races.length ? [{ q: "What running races are on this weekend?", a: `We list ${races.length} UK ${races.length === 1 ? "race" : "races"} for ${span(sat, sun)}: ${join(races.slice(0, 8).map((r) => `${r.name} (${r.place})`))}${races.length > 8 ? `, and ${races.length - 8} more` : ""}.` }] : []),
    ...(by(/^half marathon$/i).length ? [{ q: "Is there a half marathon this weekend?", a: `Yes: ${join(by(/^half marathon$/i).map((r) => `${r.name} in ${r.place} on ${longDate(r.date!)}`))}.` }] : []),
    ...(by(/^10k$/i).length ? [{ q: "Is there a 10K this weekend?", a: `Yes: ${join(by(/^10k$/i).slice(0, 6).map((r) => `${r.name} in ${r.place} on ${longDate(r.date!)}`))}.` }] : []),
    { q: "Can I still enter a race this weekend?", a: "Often, but not always. Many club races take entries on the day, while bigger ones close entries a few days before or sell out. Check the race's own website before you travel." },
    { q: "Is there a free run this weekend?", a: "Yes. Parkrun is a free 5k every Saturday morning at hundreds of parks across the UK. Our parkrun finder shows the nearest to you." },
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: `UK running races, ${span(sat, sun)}`, itemListElement: races.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/races/${r.slug}`), name: r.name })) }} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "This weekend", href: PATH }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <p className="eyebrow text-accent">{span(sat, sun)}</p>
              <h1 className="display mt-3 text-4xl sm:text-6xl">Running races this weekend</h1>
              <p className="mt-5 max-w-2xl text-lg text-muted">
                {races.length
                  ? `${races.length} UK ${races.length === 1 ? "race" : "races"} on Saturday and Sunday${counties.length > 1 ? `, across ${counties.length} counties` : ""}. ${nextRaces.length ? `Another ${nextRaces.length} next weekend.` : ""}`
                  : "We don’t have any races listed for this weekend. Next weekend’s are below, and there’s always parkrun."}
              </p>
            </div>
            <RacesNearMe races={nearMe} />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl space-y-14 px-4 py-12">
        {midweek.length > 0 && <div><h2 className="display text-3xl">Before the weekend</h2><Races races={midweek} /></div>}
        {races.length > 0 && <div><h2 className="display text-3xl">Saturday and Sunday</h2><Races races={races} /></div>}
        {nextRaces.length > 0 && <div><p className="eyebrow text-accent">{span(next.sat, next.sun)}</p><h2 className="display mt-2 text-3xl">Next weekend</h2><Races races={nextRaces} /></div>}
        {recent.length > 0 && (
          <div>
            <h2 className="display text-3xl">Just run: find the results</h2>
            <ul className="mt-4 max-w-4xl border-t-2 border-ink">
              {recent.map((r) => {
                const res = resultsFor(r);
                return (
                  <li key={`${r.slug}-${r.date}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-3 text-sm">
                    <span><Link href={`/races/${r.slug}`} className="font-semibold hover:text-accent">{r.name}</Link> <span className="text-muted">{shortDate(r.date!)}</span></span>
                    <a href={res.url} rel="noopener" target="_blank" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">{res.direct ? "Results" : "Race website"}</a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <p className="max-w-3xl text-sm text-muted">Dates come from each race’s own website or entry page. Bad weather can cancel a race at short notice, so check the race website before you travel. {SITE_NAME} isn’t connected to any of these events.</p>
        <nav aria-label="More races" className="flex flex-wrap gap-x-6 gap-y-2 border-t-2 border-ink pt-5 text-sm">
          <span className="text-muted">Plan ahead:</span>
          {[...holidays, ...months].map((h) => <Link key={h.slug} href={`/races/${h.slug}`} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">{h.name}</Link>)}
          <Link href="/races" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Every UK race</Link>
          <Link href="/parkruns" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Parkrun finder</Link>
        </nav>
      </section>
      <Faqs title="Racing this weekend: quick answers" faqs={faqs} />
    </>
  );
}
