import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs } from "@/components/Faqs";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { exactMiles } from "@/lib/geocode";
import { HYROX_CHECKED, STATIONS, daysTo } from "@/lib/hyrox";
import { eventsFrom, hyroxTowns } from "@/lib/hyrox-towns";
import { PARKRUN_RADIUS, parkrunUrl, parkrunsNear, ukParkruns } from "@/lib/parkrun";
import { SITE_NAME, abs, fitTitle } from "@/lib/site";
import { allTownStats, countySlug, townTopicIndexable } from "@/lib/stats";
import { TOWN_RADIUS } from "@/lib/topics";

export const revalidate = 21600;

type Props = { params: Promise<{ city: string }> };

const link = "font-semibold underline decoration-line underline-offset-4 hover:text-accent";
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const away = (m: number) => (m < 1 ? "under a mile" : plural(Math.round(m), "mile"));

/** Local training that covers what the race asks for, linked where this town has its own page for it. */
const TRAINING = [
  { slug: "running", label: "Running coaches" },
  { slug: "strength", label: "Strength coaches" },
  { slug: "crossfit", label: "CrossFit coaches" },
  { slug: "hiit", label: "HIIT trainers" },
  { slug: "bootcamp", label: "Bootcamps" },
];

async function load(slug: string) {
  const towns = await hyroxTowns();
  const town = towns.find((t) => t.city.slug === slug);
  return town ? { ...town, towns } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).city);
  if (!d) return {};
  const { city, coaches } = d;
  const next = eventsFrom(city)[0]?.event;
  const n = coaches.length;
  return {
    title: fitTitle(`HYROX training in ${city.name}: ${n} coaches near you`, `HYROX training in ${city.name}: ${n} coaches`, `HYROX training in ${city.name}`),
    description: `Compare ${n} trainers and studios offering HYROX training around ${city.name}, and what each one does.${next ? ` Nearest race: ${next.city}, ${next.when}.` : ""} Free to browse.`,
    alternates: { canonical: `/locations/${city.slug}/hyrox` },
  };
}

export default async function HyroxTownPage({ params }: Props) {
  const d = await load((await params).city);
  if (!d) notFound();
  const { city, coaches, own, towns } = d;
  const [stats, parkrunEvents] = await Promise.all([allTownStats(), ukParkruns()]);
  const town = city.name;
  const base = `/locations/${city.slug}`;
  const races = eventsFrom(city);
  const nearest = races[0];
  const online = coaches.filter((c) => c.online).length;
  const parkruns = parkrunsNear(city, parkrunEvents)?.closest.slice(0, 5) ?? [];
  const s = stats[city.slug];
  const training = TRAINING.filter((t) => townTopicIndexable(s, t.slug));
  const others = towns
    .filter((t) => t.city.slug !== city.slug)
    .map((t) => ({ ...t, miles: exactMiles(city, t.city) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 9);

  const faqs = [
    {
      q: `Where can I train for HYROX in ${town}?`,
      a: `We list ${coaches.length} trainers and studios around ${town} who offer HYROX training${own < coaches.length ? `, ${own} of them based in ${town} itself or nearest to it` : ""}. The closest to the centre are ${list(coaches.slice(0, 3).map((c) => c.name))}.${online ? ` ${online} of them also ${online === 1 ? "coaches" : "coach"} online.` : ""}`,
    },
    ...(nearest
      ? [{
          q: `What is the nearest HYROX race to ${town}?`,
          a: `${nearest.miles < 1 ? `${nearest.event.city} has its own race` : `${nearest.event.city}, about ${away(nearest.miles)} away in a straight line`}: ${nearest.event.when} at ${nearest.event.venue.split(",")[0]}. We read the dates on hyrox.com on ${HYROX_CHECKED}, so check the event page before you book travel.`,
        }]
      : []),
    {
      q: "What should I ask a HYROX coach before I book?",
      a: "Ask whether they hold a HYROX coaching qualification, whether they have raced it themselves, and which of the eight stations you can practise with them. Ask about the sled in particular, because it’s hard to practise without one.",
    },
  ];

  return (
    <>
      <JsonLd data={itemList(coaches.map((c) => ({ url: abs(`/trainers/${c.slug}`), name: c.name })))} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: city.county, href: `/counties/${countySlug(city.county)}` },
              { name: town, href: base },
              { name: "HYROX", href: `${base}/hyrox` },
            ]}
          />
          <h1 className="display mt-6 text-4xl sm:text-6xl">HYROX training in {town}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            {coaches.length} trainers and studios around {town} who can get you ready for eight runs and eight stations, nearest first, with what each one offers.
          </p>
          {nearest && (
            <Link href={`/hyrox#${nearest.event.slug}`} className="group mt-8 flex max-w-3xl items-end justify-between gap-6 border-y-2 border-ink py-5">
              <span>
                <span className="eyebrow block text-muted">Nearest race{nearest.miles >= 1 ? `, about ${away(nearest.miles)} away` : ""}</span>
                <span className="display mt-1 block text-2xl group-hover:text-accent sm:text-3xl">{nearest.event.city}, {nearest.event.when}</span>
              </span>
              {daysTo(nearest.event.start) > 0 && (
                <span className="shrink-0 text-right">
                  <span className="display block text-4xl tabular-nums text-accent sm:text-5xl">{daysTo(nearest.event.start)}</span>
                  <span className="text-sm text-muted">{daysTo(nearest.event.start) === 1 ? "day" : "days"} to go</span>
                </span>
              )}
            </Link>
          )}
        </div>
      </section>

      <section id="coaches" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12">
        <h2 className="display text-3xl sm:text-4xl">HYROX coaches near {town}</h2>
        <p className="mt-3 max-w-2xl text-muted">
          Everyone within {TOWN_RADIUS} miles, plus any further out with {town} as their nearest town. The notes sum up what each trainer’s own page says about HYROX.
        </p>
        <ul className="mt-6 border-t-2 border-ink">
          {coaches.map((c) => (
            <li key={c.id}>
              <Link href={`/trainers/${c.slug}`} className="group grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[16rem_minmax(0,1fr)_9rem] sm:items-baseline">
                <span className="display text-xl group-hover:text-accent">{c.name}</span>
                <span className="text-sm sm:text-base">{c.mention}</span>
                <span className="text-sm text-muted sm:text-right">
                  {c.city && c.city !== town ? `${c.city}, ` : ""}{away(c.distance_miles)}{c.online ? " + online" : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-3xl text-sm text-muted">Straight-line distances from the centre of {town}. {SITE_NAME} isn’t connected to HYROX.</p>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-2xl sm:text-3xl">What you’re training for</h2>
            <p className="mt-3 max-w-xl text-muted">A 1 km run before every station, in this order each time.</p>
            <ol className="mt-4 border-t border-line">
              {STATIONS.map((x, i) => (
                <li key={x.name} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm">
                  <span className="font-semibold"><span className="mr-3 tabular-nums text-accent">{i + 1}</span>{x.name}</span>
                  <span className="shrink-0 tabular-nums text-muted">{x.amount}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm"><Link href="/hyrox#weights" className={link}>Weights for every division</Link></p>
          </div>
          <div>
            {parkruns.length > 0 && (
              <>
                <h2 className="display text-2xl sm:text-3xl">Practise the running for free</h2>
                <p className="mt-3 max-w-xl text-muted">Half the race is 8 km of running. A Saturday parkrun gives you 5 km of it, timed. These are the closest within {PARKRUN_RADIUS} miles of {town}.</p>
                <ul className="mt-4 border-t border-line">
                  {parkruns.map((x) => (
                    <li key={x.event.slug}>
                      <a href={parkrunUrl(x.event)} rel="noopener" target="_blank" className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm font-semibold hover:text-accent">
                        <span className="min-w-0">{x.event.name}</span>
                        <span className="shrink-0 tabular-nums text-muted">{away(x.miles)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {races.length > 1 && (
              <>
                <h2 className={`display text-2xl sm:text-3xl ${parkruns.length ? "mt-10" : ""}`}>UK races from {town}</h2>
                <ul className="mt-4 border-t border-line">
                  {races.map(({ event, miles }) => (
                    <li key={event.slug}>
                      <Link href={`/hyrox#${event.slug}`} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm hover:text-accent">
                        <span className="min-w-0"><span className="font-semibold">{event.city}</span>, {event.when}</span>
                        <span className="shrink-0 tabular-nums text-muted">{miles < 1 ? `in ${town}` : away(miles)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      <Faqs title={`HYROX in ${town}: quick answers`} faqs={faqs} />

      <LinkSections>
        <LinkList title={`Build the fitness for it in ${town}`} items={training.map((t) => ({ href: `${base}/${t.slug}`, label: t.label, count: s?.topics[t.slug] }))} />
        <LinkList title="HYROX training in other towns" items={others.map((t) => ({ href: `/locations/${t.city.slug}/hyrox`, label: t.city.name, count: t.coaches.length }))} />
        <LinkList
          title="More on HYROX"
          items={[
            { href: "/hyrox", label: "HYROX UK: dates, weights and every coach" },
            { href: "/articles/hyrox-for-beginners", label: "HYROX for beginners" },
            { href: base, label: `All personal trainers in ${town}`, count: s?.total },
          ]}
        />
      </LinkSections>
    </>
  );
}
