import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { RaceTable } from "@/components/RaceTable";
import { milesBetween } from "@/lib/geocode";
import { TOWN_RACE_RADIUS, getRaceHub, hubLive, longDate, mainYear, raceWhen, racesNear, townRacesIndexable, type Race } from "@/lib/races";
import { abs, fitTitle } from "@/lib/site";
import { allTownStats, countySlug, townTopicIndexable } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";

export const revalidate = 21600;

type Props = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return CITIES.filter((c) => townRacesIndexable(c)).map((c) => ({ city: c.slug }));
}

const KINDS: { name: string; one: string; re: RegExp }[] = [
  { name: "half marathons", one: "half marathon", re: /^half marathon$/i },
  { name: "marathons", one: "marathon", re: /^marathon$/i },
  { name: "10Ks", one: "10K", re: /^10k$/i },
  { name: "10-mile races", one: "10-mile race", re: /^10 miles$/i },
  { name: "5Ks", one: "5K", re: /^5k$/i },
  { name: "trail races", one: "trail race", re: /^trail$/i },
];
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

function load(slug: string) {
  const city = CITIES.find((c) => c.slug === slug);
  if (!city) return null;
  const races = racesNear(city, new Date(), TOWN_RACE_RADIUS);
  if (!races.length) return null;
  const kinds = KINDS.map((k) => ({ ...k, races: races.filter((r) => r.distances.some((d) => k.re.test(d))) })).filter((k) => k.races.length);
  return { city, races, kinds, year: mainYear(races) ?? "" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = load((await params).city);
  if (!d) return {};
  const { city, races, kinds, year } = d;
  const top = kinds.slice().sort((a, b) => b.races.length - a.races.length).slice(0, 2).map((k) => k.name);
  return {
    title: fitTitle(
      `Races near ${city.name} ${year}: ${list(top)} (${races.length})`,
      `Running races near ${city.name} ${year}`,
      `Races near ${city.name} ${year}`,
    ),
    description: `${races.length} running races within ${TOWN_RACE_RADIUS} miles of ${city.name}, including ${list(kinds.slice(0, 3).map((k) => `${k.races.length} ${k.races.length === 1 ? k.one : k.name}`))}. Dates, entry links and when to start training.`,
    alternates: { canonical: `/locations/${city.slug}/races` },
    robots: townRacesIndexable(city) ? undefined : { index: false, follow: true },
  };
}

export default async function TownRacesPage({ params }: Props) {
  const d = load((await params).city);
  if (!d) notFound();
  const { city, races, kinds, year } = d;
  const stats = await allTownStats().catch(() => null);
  const coaches = stats ? townTopicIndexable(stats[city.slug], "running") : false;
  const county = getRaceHub(`races-in-${countySlug(city.county)}`);
  const nearby = CITIES.filter((c) => c.slug !== city.slug && townRacesIndexable(c))
    .map((c) => ({ c, miles: milesBetween(city, c) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 8);
  const where = (r: Race) => `the ${r.name}, on ${r.date ? longDate(r.date) : raceWhen(r)} (${r.place})`;
  const dated = races.filter((r) => r.date);
  const own = races.filter((r) => r.town === city.slug);

  const faqs: { q: string; a: string }[] = [];
  if (dated[0]) faqs.push({ q: `When is the next race near ${city.name}?`, a: `The next one we list is ${where(dated[0])}.` });
  for (const k of kinds.filter((x) => ["half marathon", "10K"].includes(x.one)))
    faqs.push({
      q: `Is there a ${k.one} near ${city.name}?`,
      a: `Yes. We list ${k.races.length} within ${TOWN_RACE_RADIUS} miles. The next is ${where(k.races[0])}.${k.races.length > 1 ? ` Also coming up: ${list(k.races.slice(1, 5).map((r) => `${r.name} (${raceWhen(r)})`))}.` : ""}`,
    });
  if (own.length) faqs.push({ q: `Which of these races are closest to ${city.name}?`, a: `${list(own.slice(0, 8).map((r) => r.name))}${own.length > 8 ? ` and ${own.length - 8} more` : ""} start in ${city.name} or nearer to it than to any other town we cover.` });

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: `Running races near ${city.name} ${year}`, itemListElement: races.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/races/${r.slug}`), name: r.name })) }} />
      {faqs.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />}
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Locations", href: "/locations" }, { name: city.name, href: `/locations/${city.slug}` }, { name: "Races", href: `/locations/${city.slug}/races` }]} />
          <h1 className="display mt-6 max-w-4xl text-4xl sm:text-6xl">Running races near {city.name} {year}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            {races.length} {races.length === 1 ? "race" : "races"} within {TOWN_RACE_RADIUS} miles of {city.name}, soonest first{kinds.length ? `: ${list(kinds.map((k) => `${k.races.length} ${k.races.length === 1 ? k.one : k.name}`))}` : ""}. Some races offer more than one distance.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <Link href={coaches ? `/locations/${city.slug}/running` : "/specialisms/running"} className="btn">{coaches ? `Running coaches near ${city.name}` : "Find a running coach"}</Link>
            <Link href="/races/add" className="inline-flex items-center gap-2 border-b-4 border-ink pb-1 font-bold hover:border-accent hover:text-accent">List your race <Arrow className="h-3.5 w-3.5" /></Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <RaceTable races={races} />
        {faqs.length > 0 && (
          <div className="mt-12 max-w-3xl">
            <h2 className="display text-3xl">Races near {city.name}: quick answers</h2>
            <dl className="mt-4 border-t border-line">
              {faqs.map((f) => (
                <div key={f.q} className="border-b border-line py-4">
                  <dt className="font-semibold">{f.q}</dt>
                  <dd className="mt-1.5 text-muted">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <nav aria-label="Races in other places" className="mt-12 border-t-2 border-ink pt-6">
          <p className="eyebrow text-muted">Races in other places</p>
          <ul className="mt-2 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {county && hubLive(county) && <li><Link href={`/races/${county.slug}`} className="block border-b border-line py-2 font-semibold hover:text-accent">All of {county.name}</Link></li>}
            {nearby.map(({ c, miles }) => (
              <li key={c.slug}><Link href={`/locations/${c.slug}/races`} className="flex justify-between gap-4 border-b border-line py-2 font-semibold hover:text-accent"><span>{c.name}</span><span className="text-sm font-normal text-muted">{Math.round(miles)} miles</span></Link></li>
            ))}
          </ul>
        </nav>
      </section>
    </>
  );
}
