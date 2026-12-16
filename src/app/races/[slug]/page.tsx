import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { RaceRows } from "@/components/RaceList";
import { PlanStrip, RacePlanCard } from "@/components/RacePlan";
import { TrainerCard } from "@/components/TrainerCard";
import { Arrow } from "@/components/Arrow";
import { parkrunUrl, parkrunsNear, ukParkruns } from "@/lib/parkrun";
import { FESTIVE_DAYS, RACES, RACE_HUBS, countdown, getRace, getRaceHub, hasHalf, hubLive, hubRaces, liveRaceHubs, raceWhen, raceYear, shortDate, upcomingRaces, type RaceHub } from "@/lib/races";
import { RaceTable } from "@/components/RaceTable";
import { AdRows } from "@/components/AdRows";
import { SITE_NAME } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";
import { cachedSearch } from "@/lib/trainers";

// Countdowns move every day, so pages are rebuilt a few times a day.
export const revalidate = 21600;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...RACES.map((r) => ({ slug: r.slug })), ...RACE_HUBS.map((h) => ({ slug: h.slug }))];
}

const titleFor = (name: string, year?: string, half = true) =>
  half ? `${name}${year ? ` ${year}` : ""} training plan: when to start, and a race-day countdown` : `${name}${year ? ` ${year}` : ""}: date, countdown and when to start training`;

const hubYear = (h: RaceHub) => hubRaces(h).find((r) => r.date)?.date?.slice(0, 4) ?? "";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const hub = getRaceHub(slug);
  if (hub) {
    const n = hubRaces(hub).length;
    const y = hub.kind === "month" ? "" : hubYear(hub);
    return {
      title: `${hub.heading}${y ? ` ${y}` : ""}: race dates and countdowns`,
      description: `${n} ${hub.kind === "type" ? `UK ${hub.name.toLowerCase()}` : hub.kind === "nation" ? `running races in ${hub.name}` : `UK running races in ${hub.name}`} coming up${hub.kind === "type" ? "" : ", from 5Ks to marathons"}, with the race date, a countdown for each and the date to start training.`,
      alternates: { canonical: `/races/${hub.slug}` },
      robots: hubLive(hub) ? undefined : { index: false },
    };
  }
  const r = getRace(slug);
  if (!r) return {};
  const c = countdown(r);
  const past = !!c && c.days < 0;
  const year = raceYear(r);
  const description = r.date
    ? `${r.name} ${year} is on ${raceWhen(r)} in ${r.place}. See how many weeks you have, the Monday to start a 12-week plan, running coaches and parkruns nearby.`
    : `${r.name} usually runs in ${raceWhen(r).replace("Usually ", "")}. When to start training, running coaches and parkruns nearby.`;
  const festiveDay = FESTIVE_DAYS.find((d) => d.date === r.date);
  return {
    title: festiveDay ? `${r.name} ${year}: ${festiveDay.name} race date, distances and entry` : titleFor(r.name, year, hasHalf(r)),
    description,
    alternates: { canonical: `/races/${r.slug}` },
    robots: past ? { index: false } : undefined,
    openGraph: { title: `${r.name} ${year ?? ""} countdown | ${SITE_NAME}`.replace("  ", " "), description, url: `/races/${r.slug}` },
  };
}

function HubPage({ hub }: { hub: RaceHub }) {
  const races = hubRaces(hub);
  const y = hub.kind === "month" ? "" : hubYear(hub);
  const groups: { title: string; hubs: RaceHub[] }[] = [
    { title: "By distance", hubs: liveRaceHubs("type") },
    { title: "By nation", hubs: liveRaceHubs("nation") },
    { title: "By month", hubs: liveRaceHubs("month") },
  ].map((g) => ({ ...g, hubs: g.hubs.filter((h) => h !== hub) })).filter((g) => g.hubs.length);
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: hub.name, href: `/races/${hub.slug}` }]} />
          <h1 className="display mt-6 max-w-4xl text-4xl sm:text-6xl">{hub.heading}{y ? ` ${y}` : ""}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            {races.length} {races.length === 1 ? "race" : "races"} coming up, soonest first. Each has its own page with the date, a countdown and the Monday to start training, plus running coaches and parkruns near the start.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        {races.length ? <RaceTable races={races} /> : <p className="text-muted">No races listed here right now. <Link href="/races" className="underline">See every UK race</Link>.</p>}
        {groups.length > 0 && (
          <nav aria-label="More ways to find a race" className="mt-10 grid gap-8 border-t-2 border-ink pt-6 sm:grid-cols-3">
            {groups.map((g) => (
              <div key={g.title}>
                <p className="eyebrow text-muted">{g.title}</p>
                <ul className="mt-2">
                  {g.hubs.map((h) => (
                    <li key={h.slug}><Link href={`/races/${h.slug}`} className="flex justify-between gap-4 border-b border-line py-2 font-semibold hover:text-accent"><span>{h.name}</span><span className="text-sm font-normal text-muted">{hubRaces(h).length}</span></Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}
      </section>
    </>
  );
}

export default async function RacePage({ params }: Props) {
  const slug = (await params).slug;
  const hub = getRaceHub(slug);
  if (hub) return <HubPage hub={hub} />;
  const r = getRace(slug);
  if (!r) notFound();
  const c = countdown(r);
  const past = !!c && c.days < 0;
  const half = hasHalf(r);
  // Boxing Day, New Year's Eve and New Year's Day races are short club races days away: a 12-week half marathon plan doesn't fit them.
  const festiveDay = FESTIVE_DAYS.find((d) => d.date === r.date);
  const town = CITIES.find((t) => t.slug === r.town);
  const year = raceYear(r);

  const [coaches, parkruns] = await Promise.all([
    town ? cachedSearch({ lat: town.lat, lng: town.lng, radius: 25, styles: ["running"] }).catch(() => ({ trainers: [], total: 0 })) : { trainers: [], total: 0 },
    town ? ukParkruns().then((all) => parkrunsNear(town, all)).catch(() => null) : null,
  ]);
  const others = upcomingRaces().filter((x) => x.slug !== r.slug).slice(0, 6);

  const faqs = [
    c && !festiveDay && { q: `When should I start training for the ${r.name}?`, a: `For a 12-week plan, start on ${shortDate(c.planStart, true)}. That makes week 12 your race week, ending with the race on ${raceWhen(r)}.` },
    { q: `What distances does the ${r.name} have?`, a: `${r.distances.join(", ")}, starting in ${r.place}. Check the official site for start times, entry and any age limits.` },
    half && { q: "Can a beginner run a half marathon in 12 weeks?", a: "Yes, if you can already run for about 30 minutes without stopping (roughly 5 km at an easy pace) and can train four times a week. If you can’t run 5 km yet, spend 4 to 8 weeks building up to it first." },
    { q: `How do I enter the ${r.name}?`, a: `Through the organiser’s official website. Big races often sell out, so check entry opening dates early. ${SITE_NAME} isn’t connected to the event.` },
  ].filter(Boolean) as { q: string; a: string }[];

  const event = r.date && {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${r.name} ${year}`,
    startDate: r.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    sport: "Running",
    location: { "@type": "Place", name: r.place, address: { "@type": "PostalAddress", addressLocality: town?.name ?? r.place, addressCountry: "GB" } },
    url: r.url,
  };

  return (
    <>
      {event && <JsonLd data={event} />}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: r.name, href: `/races/${r.slug}` }]} />
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end">
          <div>
            <p className="eyebrow text-accent">{r.distances.join(" · ")} · {r.place}</p>
            <h1 className="display mt-3 text-4xl sm:text-6xl">{r.name}{year ? ` ${year}` : ""}{half ? ": your training countdown" : ""}</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              {past
                ? `This year’s race has been run. The organiser will publish the next date on the official site.`
                : c
                  ? `Race day is ${raceWhen(r)}. ${half ? `To follow a 12-week plan, week 1 starts on ${shortDate(c.planStart, true)}.` : "Here’s how long you have, and who can help you train for it."}`
                  : `The ${r.name} usually runs in ${raceWhen(r).replace("Usually ", "")}. The organiser hasn’t published the next date yet.`}
            </p>
          </div>
          {c && !past && (
            <dl className="border-t-2 border-ink">
              <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                <dt className="text-sm text-muted">Time to race day</dt>
                <dd className="display text-5xl tabular-nums text-accent">{c.days >= 14 ? `${c.weeks} weeks` : c.days === 0 ? "Today" : `${c.days} day${c.days === 1 ? "" : "s"}`}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                <dt className="text-sm text-muted">Race day</dt>
                <dd className="font-semibold">{raceWhen(r)}</dd>
              </div>
              {!festiveDay && (
                <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                  <dt className="text-sm text-muted">12-week plan starts</dt>
                  <dd className="font-semibold">{shortDate(c.planStart, true)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                <dt className="text-sm text-muted">Entry and details</dt>
                <dd><a href={r.url} rel="noopener" target="_blank" className="font-semibold text-accent underline-offset-2 hover:underline">Official site ↗</a></dd>
              </div>
            </dl>
          )}
        </div>
      </div>

      {festiveDay && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <p className="eyebrow text-accent">{festiveDay.name} {r.date!.slice(0, 4)}</p>
            <h2 className="display mt-3 text-3xl">More festive races</h2>
            <p className="mt-2 max-w-2xl text-muted">
              Every UK race we’ve checked for Boxing Day, New Year’s Eve and New Year’s Day, with the trainers we list near each one.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/boxing-day-races" className="btn">Boxing Day and New Year’s Day races</Link>
              <Link href="/january-fitness" className="btn-dark">January fitness near you</Link>
            </div>
          </div>
        </section>
      )}

      {c && !past && !festiveDay && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <h2 className="display text-3xl sm:text-4xl">Your 12 weeks to the {r.name}</h2>
            <p className="mt-2 max-w-2xl text-muted">Every Monday from week 1 to race week, with the milestones from our first half marathon plan.</p>
            <div className="mt-6"><PlanStrip race={r} /></div>
            <div className="mt-10"><RacePlanCard race={r} /></div>
            <AdRows placement="race" className="mt-12 max-w-3xl" />
          </div>
        </section>
      )}

      {coaches.trainers.length > 0 && town && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="display text-3xl">Running coaches near {town.name}</h2>
                <p className="mt-2 max-w-2xl text-muted">Independent coaches who list running as a specialism, within 25 miles of the start.</p>
              </div>
              <Link href={`/locations/${town.slug}/running`} className="inline-flex items-center gap-2 border-b-4 border-accent pb-1 font-bold hover:text-accent">All running coaches <Arrow className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {coaches.trainers.slice(0, 6).map((t) => <TrainerCard key={t.id} t={t} />)}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 lg:grid-cols-2">
          {parkruns && parkruns.closest.length > 0 && town && (
            <div>
              <h2 className="display text-3xl">parkruns near {town.name}</h2>
              <p className="mt-2 text-muted">A free, timed 5 km every Saturday morning: a good way to practise race mornings.</p>
              <ul className="mt-4 border-t border-line">
                {parkruns.closest.map(({ event, miles }) => (
                  <li key={event.slug}>
                    <a href={parkrunUrl(event)} rel="noopener" target="_blank" className="flex items-baseline justify-between gap-4 border-b border-line py-3 hover:text-accent">
                      <span className="font-semibold">{event.name}</span>
                      <span className="whitespace-nowrap text-sm tabular-nums text-muted">{miles < 1 ? "under 1 mile" : `${Math.round(miles)} miles`}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="display text-3xl">Questions about the {r.name}</h2>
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

      {others.length > 0 && (
        <section className="border-t border-line bg-soft">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <h2 className="display text-3xl">More UK races coming up</h2>
            <div className="max-w-3xl"><RaceRows races={others} /></div>
            <Link href="/races" className="mt-6 inline-flex items-center gap-2 border-b-4 border-accent pb-1 font-bold hover:text-accent">Every race and its countdown <Arrow className="h-3.5 w-3.5" /></Link>
            <p className="mt-6 max-w-2xl text-xs text-muted">
              Race dates come from each organiser’s own website. Always check the official site before you enter, as places sell out and dates can change. {SITE_NAME} isn’t connected to any of these events.
            </p>
          </div>
        </section>
      )}
    </>
  );
}

export const dynamicParams = false;