import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs } from "@/components/Faqs";
import { RaceRows } from "@/components/RaceList";
import { festiveFor, festiveOver } from "@/lib/festive-parkruns";
import { parkrunUrl } from "@/lib/parkrun";
import { MIN_PARKRUNS, nextSaturday, parkrunCounties } from "@/lib/parkrun-counties";
import { countyOf, getRaceHub, hubLive, upcomingRaces } from "@/lib/races";
import { SITE_NAME, fitTitle } from "@/lib/site";
import { countyBySlug } from "@/lib/stats";

export const revalidate = 21600;

type Props = { params: Promise<{ county: string }> };

// Built on the first visit: the lists come from parkrun's feed, and a deploy shouldn't depend on it being up.
export const generateStaticParams = () => [];

async function load(slug: string) {
  if (!countyBySlug(slug)) return null;
  const all = await parkrunCounties();
  // An empty list means the feed is down. An error keeps the last good copy of the page; a 404 would drop it from Google.
  if (!all.length) throw new Error("parkrun list unavailable");
  return { all, here: all.find((c) => c.county.slug === slug) };
}

const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));
const away = (m: number, town: string) => (m < 1 ? `Under a mile from the centre of ${town}` : `${Math.round(m)} ${Math.round(m) === 1 ? "mile" : "miles"} from ${town}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).county);
  if (!d?.here) return {};
  const { county, events } = d.here;
  const juniors = events.filter((e) => e.junior).length;
  const n = events.length - juniors;
  const towns = [...new Set(events.map((e) => e.town.name))];
  return {
    title: fitTitle(`Parkruns in ${county.name}: all ${n} free 5k runs and where they are`, `Parkruns in ${county.name}: all ${n} free 5k runs`, `Parkruns in ${county.name}`),
    description: `${n} free Saturday parkruns${juniors ? ` and ${juniors} junior ${juniors === 1 ? "parkrun" : "parkruns"}` : ""} in and around ${county.name}, listed by nearest town: ${towns.length > 5 ? `${towns.slice(0, 5).join(", ")} and more` : join(towns)}.`,
    alternates: { canonical: `/parkruns/${county.slug}` },
    robots: events.length >= MIN_PARKRUNS ? undefined : { index: false, follow: true },
    openGraph: { title: `Parkruns in ${county.name} | ${SITE_NAME}`, url: `/parkruns/${county.slug}`, images: [{ url: "/photos/parkrun-finish-sign.jpg", width: 1800, height: 1500 }] },
  };
}

export default async function CountyParkrunsPage({ params }: Props) {
  const d = await load((await params).county);
  if (!d) notFound();
  // Every town page links here, and a very small county can have no parkrun of its own.
  if (!d.here) redirect("/parkruns");
  const { county, events } = d.here;
  const fiveK = events.filter((e) => !e.junior);
  const juniors = events.filter((e) => e.junior);
  const towns = county.towns
    .map((t) => ({ t, list: events.filter((e) => e.town.slug === t.slug).sort((a, b) => Number(a.junior) - Number(b.junior) || a.miles - b.miles) }))
    .filter((x) => x.list.length)
    .sort((a, b) => a.t.name.localeCompare(b.t.name));
  const festive = !festiveOver();
  const newYear = festive ? fiveK.filter((e) => festiveFor(e.slug)?.newYear) : [];
  const races = upcomingRaces().filter((r) => r.date && countyOf(r) === county.name).slice(0, 5);
  const raceHub = getRaceHub(`races-in-${county.slug}`);
  const others = d.all.filter((c) => c.county.nation === county.nation && c.county.slug !== county.slug);

  const faqs = [
    { q: `How many parkruns are there in ${county.name}?`, a: `We count ${fiveK.length} Saturday 5k ${fiveK.length === 1 ? "event" : "events"}${juniors.length ? ` and ${juniors.length} junior ${juniors.length === 1 ? "event" : "events"}` : ""} in and around ${county.name}, going by the nearest town we cover.` },
    ...towns.filter((x) => x.list.some((e) => !e.junior)).slice(0, 4).map(({ t, list }) => ({
      q: `Where is the nearest parkrun to ${t.name}?`,
      a: `${list[0].name} is the closest to the centre of ${t.name}, ${list[0].miles < 1 ? "under a mile away" : `about ${Math.round(list[0].miles)} ${Math.round(list[0].miles) === 1 ? "mile" : "miles"} away`} in a straight line.${list.filter((e) => !e.junior).length > 1 ? ` ${list.filter((e) => !e.junior)[1].name} is next.` : ""}`,
    })),
    ...(newYear.length ? [{ q: `Which ${county.name} parkruns are on for New Year's Day?`, a: `${join(newYear.map((e) => e.name))}. Check the event's own page for the start time.` }] : []),
  ];

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Parkruns", href: "/parkruns" }, { name: county.name, href: `/parkruns/${county.slug}` }]} />
          <p className="eyebrow mt-6 text-accent">Next one: {nextSaturday()}</p>
          <h1 className="display mt-3 text-4xl sm:text-6xl">Parkruns in {county.name}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            {fiveK.length} free Saturday 5k {fiveK.length === 1 ? "run" : "runs"}{juniors.length ? ` and ${juniors.length} junior 2k ${juniors.length === 1 ? "run" : "runs"} on Sundays` : ""}, in and around {county.name}, listed by nearest town.
          </p>
          {towns.length > 3 && (
            <nav aria-label="Towns" className="mt-6 flex max-w-4xl flex-wrap gap-x-6 gap-y-2 text-sm">
              <span className="text-muted">Jump to:</span>
              {towns.map(({ t }) => <a key={t.slug} href={`#${t.slug}`} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">{t.name}</a>)}
            </nav>
          )}
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-x-14 gap-y-10 px-4 py-12 md:grid-cols-2">
        {towns.map(({ t, list }) => (
          <div key={t.slug} id={t.slug} className="scroll-mt-24">
            <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
              <h2 className="display text-2xl">Near {t.name}</h2>
              <Link href={`/locations/${t.slug}`} className="shrink-0 text-sm text-muted underline decoration-line underline-offset-4 hover:text-accent">Trainers near {t.name}</Link>
            </div>
            <ul>
              {list.map((e) => (
                <li key={e.slug} className="border-b border-line py-2.5 text-sm">
                  <a href={parkrunUrl(e)} rel="noopener" target="_blank" className="font-semibold hover:text-accent">{e.name}</a>
                  {e.junior && <span className="text-muted"> (2k, ages 4 to 14)</span>}
                  {festive && festiveFor(e.slug)?.newYear && <span className="text-xs font-semibold text-accent"> · on 1 Jan</span>}
                  <span className="block text-muted">{away(e.miles, t.name)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <p className="mx-auto max-w-7xl px-4 pb-12 text-sm text-muted">
        Names and places come from parkrun’s own event list, refreshed every week. Distances are straight lines. Runs can be called off at short notice, so check the event’s page before you go. {SITE_NAME} isn’t connected to parkrun.
      </p>
      {races.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <h2 className="display text-3xl">Races in {county.name}</h2>
            <div className="max-w-3xl"><RaceRows races={races} /></div>
            {raceHub && hubLive(raceHub) && <Link href={`/races/${raceHub.slug}`} className="mt-5 inline-block border-b-4 border-accent pb-1 font-bold hover:text-accent">All races in {county.name}</Link>}
          </div>
        </section>
      )}
      <Faqs title={`Parkrun in ${county.name}: quick answers`} faqs={faqs} />
      {others.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <h2 className="display text-2xl">Parkruns elsewhere in {county.nation}</h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {others.map((c) => <li key={c.county.slug}><Link href={`/parkruns/${c.county.slug}`} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">{c.county.name}</Link></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
