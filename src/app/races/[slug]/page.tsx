import type { Metadata } from "next";
import Link from "next/link";
import { TownLinks } from "@/components/TownLinks";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { RaceRows } from "@/components/RaceList";
import { PlanStrip, RacePlanCard } from "@/components/RacePlan";
import { TrainerCard } from "@/components/TrainerCard";
import { Arrow } from "@/components/Arrow";
import { parkrunUrl, parkrunsNear, ukParkruns } from "@/lib/parkrun";
import { FESTIVE_DAYS, RACE_HUBS, countdown, countyOf, datedHub, getRace, getRaceHub, hasHalf, hubLive, hubRaces, liveRaceHubs, longDate, mainYear, racesNear, raceWhen, raceYear, RESULTS_DAYS, shortDate, laterDates, townRacesIndexable, upcomingRaces, type Race, type RaceHub } from "@/lib/races";
import { resultsFor } from "@/lib/race-results";
import { RaceTable } from "@/components/RaceTable";
import { AdRows } from "@/components/AdRows";
import { allTownStats, townTopicIndexable } from "@/lib/stats";
import { SITE_NAME, abs, fitTitle, seoTitle } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";
import { cachedSearch } from "@/lib/trainers";

// Countdowns move every day, so pages are rebuilt a few times a day.
export const revalidate = 21600;

type Props = { params: Promise<{ slug: string }> };

// The list pages and the next hundred races are built up front; the rest are built on their first visit, so a longer
// race list doesn't slow every deploy down (each race page looks up coaches and parkruns nearby).
export function generateStaticParams() {
  return [...upcomingRaces().slice(0, 100).map((r) => ({ slug: r.slug })), ...liveRaceHubs().map((h) => ({ slug: h.slug }))];
}

/** "Sun 14 March": the race day, for titles. People search "when is <race> 2027", so the answer goes in the title. */
const dayLabel = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "Europe/London" }).replace(",", "");

const titleFor = (name: string, year?: string, half = true, date?: string) => {
  const y = year ? ` ${year}` : "";
  // A long name drops the ending, so Google shows the whole title.
  if (date && `${name}${y}`.length > 38) return `${name}${y}: ${dayLabel(date)}`;
  if (date) return half ? `${name}${y} (${dayLabel(date)}): when to start training` : `${name}${y}: ${dayLabel(date)}, when to start training`;
  return half ? `${name}${y}: when to start training` : `${name}${y}: date and when to start training`;
};

const hubYear = (h: RaceHub) => mainYear(hubRaces(h)) ?? "";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const hub = getRaceHub(slug);
  if (hub) {
    const n = hubRaces(hub).length;
    const y = datedHub(hub) ? "" : hubYear(hub);
    // Month hubs rank 7-11 for "10k races March 2027"-style searches, so their titles name the distances on offer.
    const kinds = datedHub(hub) ? monthKinds(hubRaces(hub)).slice(0, 3).map((x) => kindOf(x.t)) : [];
    return {
      // Dec 2026 queries: "march races 2027", "running events in march 2027", "10k races march 2027".
      title: seoTitle(kinds.length ? `${hub.name} races UK: ${join(kinds)} running events (${n})` : `${hub.heading}${y ? ` ${y}` : ""}: race dates and countdowns`),
      description: `${n} ${hub.kind === "type" ? `UK ${hub.name.toLowerCase()}` : hub.kind === "nation" || hub.kind === "county" ? `running races in ${hub.name}` : hub.kind === "holiday" ? `UK running races over the ${hub.name} weekend` : `UK running races in ${hub.name}`} coming up${hub.kind === "type" ? "" : ", from 5Ks to marathons"}, with the race date, a countdown for each and the date to start training.`,
      alternates: { canonical: `/races/${hub.slug}` },
      robots: hubLive(hub) ? undefined : { index: false },
    };
  }
  const r = getRace(slug);
  if (!r) return {};
  const c = countdown(r);
  const past = !!c && c.days < 0;
  const year = raceYear(r);
  const showResults = past && c!.days >= -RESULTS_DAYS;
  const description = past
    ? `Where to find the ${r.name} ${year} results. The race was run on ${raceWhen(r)} in ${r.place}. Plus races coming up nearby and running coaches.`
    : r.date
    ? `${r.name} ${year} is on ${raceWhen(r)} in ${r.place}. See how many weeks you have, the Monday to start a 12-week plan, running coaches and parkruns nearby.`
    : `${r.name} usually runs in ${raceWhen(r).replace("Usually ", "")}. When to start training, running coaches and parkruns nearby.`;
  const festiveDay = FESTIVE_DAYS.find((d) => d.date === r.date);
  return {
    title: showResults ? fitTitle(`${r.name} ${year} results, and races coming up nearby`, `${r.name} ${year} results`) : seoTitle(festiveDay ? `${r.name} ${year}: date, distances and entry` : titleFor(r.name, year, hasHalf(r), past ? undefined : r.date)),
    description,
    alternates: { canonical: `/races/${r.slug}` },
    robots: past && !showResults ? { index: false } : undefined,
    openGraph: { title: `${r.name} ${year ?? ""} countdown | ${SITE_NAME}`.replace("  ", " "), description, url: `/races/${r.slug}` },
  };
}

function HubPage({ hub }: { hub: RaceHub }) {
  const races = hubRaces(hub);
  const y = datedHub(hub) ? "" : hubYear(hub);
  const groups: { title: string; hubs: RaceHub[] }[] = [
    { title: "By distance", hubs: liveRaceHubs("type") },
    { title: "By nation", hubs: liveRaceHubs("nation") },
    { title: "By month", hubs: [...liveRaceHubs("month"), ...liveRaceHubs("holiday")] },
    // Only a nation page lists its counties: there are too many to repeat under every list.
    { title: `Counties in ${hub.name}`, hubs: hub.kind === "nation" ? liveRaceHubs("county").filter((h) => hubRaces(h).every(hub.match)) : [] },
  ].map((g) => ({ ...g, hubs: g.hubs.filter((h) => h !== hub) })).filter((g) => g.hubs.length);
  const faqs = hubFaqs(hub, races);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: `${hub.heading}${y ? ` ${y}` : ""}`, itemListElement: races.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/races/${r.slug}`), name: r.name })) }} />
      {faqs.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />}
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: hub.name, href: `/races/${hub.slug}` }]} />
          <h1 className="display mt-6 max-w-4xl text-4xl sm:text-6xl">{hub.heading}{y ? ` ${y}` : ""}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            {races.length} {races.length === 1 ? "race" : "races"} coming up, soonest first.{races[0]?.date ? ` Next: the ${races[0].name} on ${longDate(races[0].date)}, starting in ${races[0].place}.` : ""} Each has its own page with the date, a countdown and the Monday to start training, plus running coaches and parkruns near the start.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        {races.length ? <RaceTable races={races} /> : <p className="text-muted">No races listed here right now. <Link href="/races" className="underline">See every UK race</Link>.</p>}
        {datedHub(hub) && monthKinds(races).length > 1 && (
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {monthKinds(races).map(({ t, races: rs }) => (
              <div key={t.slug} id={t.slug}>
                <h2 className="display text-2xl">{t.name} {hub.kind === "holiday" ? "at" : "in"} {hub.name}</h2>
                <ul className="mt-3 border-t border-line">
                  {rs.map((r) => (
                    <li key={`${r.slug}-${r.date}`}>
                      <Link href={`/races/${r.slug}`} className="flex justify-between gap-4 border-b border-line py-2 hover:text-accent">
                        <span className="font-semibold">{r.name}<span className="block text-sm font-normal text-muted">{r.place}</span></span>
                        <span className="shrink-0 text-sm text-muted">{r.date ? shortDate(r.date) : raceWhen(r)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {faqs.length > 0 && (
          <div className="mt-12 max-w-3xl">
            <h2 className="display text-3xl">{hub.heading}{y ? ` ${y}` : ""}: quick answers</h2>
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
        {groups.length > 0 && (
          <nav aria-label="More ways to find a race" className="mt-10 grid gap-8 border-t-2 border-ink pt-6 sm:grid-cols-2 lg:grid-cols-3">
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
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <TownLinks title="Personal trainers and running coaches near you" />
        </div>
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
  const later = laterDates(r);
  // Boxing Day, New Year's Eve and New Year's Day races are short club races days away: a 12-week half marathon plan doesn't fit them.
  const festiveDay = FESTIVE_DAYS.find((d) => d.date === r.date);
  const town = CITIES.find((t) => t.slug === r.town);
  const year = raceYear(r);

  const [coaches, parkruns, townRunning] = await Promise.all([
    town ? cachedSearch({ lat: town.lat, lng: town.lng, radius: 25, styles: ["running"] }).catch(() => ({ trainers: [], total: 0 })) : { trainers: [], total: 0 },
    town ? ukParkruns().then((all) => parkrunsNear(town, all)).catch(() => null) : null,
    // Smaller race towns have no running page of their own (the link used to be a 404), so they get the UK-wide one.
    town ? allTownStats().then((s) => townTopicIndexable(s[town.slug], "running")).catch(() => false) : false,
  ]);
  const near = town ? racesNear(town).filter((x) => x.slug !== r.slug).slice(0, 5) : [];
  const others = upcomingRaces().filter((x) => x.slug !== r.slug && !near.includes(x)).slice(0, 6);
  // The race finder pages this race appears on, so each race page links up to its distance, nation and month.
  const hubs = liveRaceHubs().filter((h) => h.match(r));

  const faqs = [
    r.date && { q: `When is the ${r.name} ${year}?`, a: `The ${r.name} ${year} is on ${longDate(r.date)}, starting in ${r.place}. ${past ? "That race has now been run." : `That is ${c!.days >= 14 ? `${c!.weeks} weeks` : `${c!.days} day${c!.days === 1 ? "" : "s"}`} from today.`}` },
    past && { q: `Where are the ${r.name} ${year} results?`, a: resultsFor(r).direct ? `On ${resultsFor(r).host}, linked at the top of this page. They can take a day or two to appear.` : `Check the race’s own website, linked at the top of this page. Organisers usually post results there, or link to their timing company, within a day or two.` },
    later.length > 0 && { q: `Does the ${r.name} run more than once a year?`, a: `Yes. After ${raceWhen(r)}, it is also on ${join(later.map((e) => longDate(e.date!)))}.` },
    c && !past && !festiveDay && { q: `When should I start training for the ${r.name}?`, a: `For a 12-week plan, start on ${shortDate(c.planStart, true)}. That makes week 12 your race week, ending with the race on ${raceWhen(r)}.` },
    { q: `What distances does the ${r.name} have?`, a: `${r.distances.join(", ")}, starting in ${r.place}. Check the official site for start times, entry and any age limits.` },
    half && { q: "Can a beginner run a half marathon in 12 weeks?", a: "Yes, if you can already run for about 30 minutes without stopping (roughly 5 km at an easy pace) and can train four times a week. If you can’t run 5 km yet, spend 4 to 8 weeks building up to it first." },
    { q: `How do I enter the ${r.name}?`, a: `Through the organiser’s official website. Big races often sell out, so check entry opening dates early. ${SITE_NAME} isn’t connected to the event.` },
  ].filter(Boolean) as { q: string; a: string }[];

  // Google's event listings want one event per page, with a real place and a plain description of the race itself.
  const event = r.date && {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${r.name} ${year}`,
    description: describeRace(r),
    startDate: r.date,
    endDate: r.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    sport: "Running",
    location: {
      "@type": "Place",
      name: r.place,
      address: { "@type": "PostalAddress", addressLocality: town && r.place.includes(town.name) ? town.name : r.place, ...(countyOf(r) ? { addressRegion: countyOf(r) } : {}), addressCountry: "GB" },
    },
    url: abs(`/races/${r.slug}`),
    sameAs: r.url,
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
            <h1 className="display mt-3 text-4xl sm:text-6xl">{r.name}{year ? ` ${year}` : ""}{past ? ": results" : half ? ": your training countdown" : ""}</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              {past
                ? `The race was run on ${raceWhen(r)}. The organiser will publish the next date on the official site.`
                : c
                  ? `Race day is ${raceWhen(r)}. ${half ? `To follow a 12-week plan, week 1 starts on ${shortDate(c.planStart, true)}.` : "Here’s how long you have, and who can help you train for it."}`
                  : `The ${r.name} usually runs in ${raceWhen(r).replace("Usually ", "")}. The organiser hasn’t published the next date yet.`}
            </p>
          </div>
          {past && (
            <div className="border-t-2 border-ink pt-4">
              <p className="eyebrow text-accent">Results</p>
              <p className="mt-2 text-muted">{resultsFor(r).direct ? "This is where the results go. They can take a day or two to appear." : "Organisers usually post results on the race’s own website, or link to their timing company."}</p>
              <a href={resultsFor(r).url} rel="noopener" target="_blank" className="btn mt-4">{resultsFor(r).direct ? `Results on ${resultsFor(r).host}` : "Go to the race website"}</a>
            </div>
          )}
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
              {later.length > 0 && (
                <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                  <dt className="text-sm text-muted">Also on</dt>
                  <dd className="text-right font-semibold">
                    {later.map((e) => (
                      <a key={e.date} href={e.url} rel="noopener" target="_blank" className="block underline-offset-2 hover:text-accent hover:underline">{raceWhen(e)} ↗</a>
                    ))}
                  </dd>
                </div>
              )}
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
              {festiveDay.date === "2026-12-26" ? <Link href="/boxing-day-races" className="btn">Boxing Day races</Link> : <Link href="/new-years-day-races" className="btn">New Year’s Eve and New Year’s Day races</Link>}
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
              <Link href={townRunning ? `/locations/${town.slug}/running` : "/specialisms/running"} className="inline-flex items-center gap-2 border-b-4 border-accent pb-1 font-bold hover:text-accent">All running coaches <Arrow className="h-3.5 w-3.5" /></Link>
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

      {(near.length > 0 || hubs.length > 0) && (
        <section className="border-t border-line">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            {near.length > 0 && town && (
              <div>
                <h2 className="display text-3xl">Other races near {town.name}</h2>
                <p className="mt-2 text-muted">Starting within 30 miles, soonest first.</p>
                <div className="max-w-3xl"><RaceRows races={near} /></div>
                {townRacesIndexable(town) && <Link href={`/locations/${town.slug}/races`} className="mt-6 inline-flex items-center gap-2 border-b-4 border-accent pb-1 font-bold hover:text-accent">All races near {town.name} <Arrow className="h-3.5 w-3.5" /></Link>}
              </div>
            )}
            {hubs.length > 0 && (
              <nav aria-label="Races like this one">
                <p className="eyebrow text-muted">Races like this one</p>
                <ul className="mt-2">
                  {hubs.map((h) => (
                    <li key={h.slug}><Link href={`/races/${h.slug}`} className="flex justify-between gap-4 border-b border-line py-2 font-semibold hover:text-accent"><span>{h.heading}</span><span className="text-sm font-normal text-muted">{hubRaces(h).length}</span></Link></li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </section>
      )}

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

const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));
const dayMonth = (r: Race) => (r.date ? shortDate(r.date).replace(/^\w+ /, "") : raceWhen(r));
const named = (rs: Race[], max = 6) => join([...rs.slice(0, max).map((r) => `${r.name} (${dayMonth(r)})`), ...(rs.length > max ? [`${rs.length - max} more`] : [])]);
const KIND: Record<string, [string, string]> = {
  "half-marathons": ["half marathon", "half marathons"],
  marathons: ["marathon", "marathons"],
  "10k-races": ["10K", "10Ks"],
  "10-mile-races": ["10-mile race", "10-mile races"],
  "5k-races": ["5K", "5Ks"],
  "trail-races": ["trail race", "trail races"],
};
const kindOf = (h: RaceHub, n = 2) => (KIND[h.slug] ?? [h.name.toLowerCase(), h.name.toLowerCase()])[n === 1 ? 0 : 1];
const typeHubs = () => RACE_HUBS.filter((h) => h.kind === "type");
/** The distances on offer in a month, biggest first, each with its races (a race with several distances counts in each). */
const monthKinds = (races: Race[]) => typeHubs().map((t) => ({ t, races: races.filter(t.match) })).filter((x) => x.races.length).sort((a, b) => b.races.length - a.races.length);
const nationOf = (r: Race) => CITIES.find((c) => c.slug === r.town)?.nation;

/**
 * Plain answers for a race finder page, built only from the races listed on it: what is on, the first one,
 * and when to start training. Each answer names real races and dates, so every hub says something of its own.
 */
function hubFaqs(hub: RaceHub, races: Race[]): { q: string; a: string }[] {
  if (races.length < 2) return [];
  const out: { q: string; a: string }[] = [];
  const on = hub.kind === "holiday" ? "at" : "in";
  const first = races.find((r) => r.date) ?? races[0];
  const firstHalf = races.find((r) => r.date && hasHalf(r));
  const where = (r: Race) => `${r.name}, on ${r.date ? longDate(r.date) : raceWhen(r)} (${r.place})`;
  if (datedHub(hub)) {
    const parts = typeHubs()
      .map((t) => ({ t, k: races.filter(t.match).length }))
      .filter((x) => x.k)
      .map((x) => `${x.k} ${kindOf(x.t, x.k)}`);
    out.push({ q: `What running races are there ${on} ${hub.name}?`, a: `We list ${races.length} UK races ${on} ${hub.name}${parts.length ? `, with ${join(parts)} (some races offer more than one distance)` : ""}. In date order: ${named(races, 8)}.` });
    out.push({ q: `What is the first race ${on} ${hub.name}?`, a: `${where(first)}.` });
    if (firstHalf) {
      const c = countdown(firstHalf);
      if (c && c.days > 0) out.push({ q: `When should I start training for a half marathon ${on} ${hub.name}?`, a: `For a 12-week plan, start on ${longDate(c.planStart)} for the ${firstHalf.name} on ${longDate(firstHalf.date!)}. ${hub.kind === "month" ? "Later races that month give you up to a few more weeks." : "Good Friday is 26 March 2027 and Easter Monday is 29 March."}` });
    }
  } else if (hub.kind === "type") {
    const kind = kindOf(hub);
    out.push({ q: `When is the next ${kindOf(hub, 1)} in the UK?`, a: `${where(first)}. After that: ${named(races.filter((r) => r !== first).slice(0, 3))}.` });
    const months = new Map<string, number>();
    for (const r of races) if (r.date) { const m = longDate(r.date).split(" ").slice(2).join(" "); months.set(m, (months.get(m) ?? 0) + 1); }
    const busiest = [...months].sort((a, b) => b[1] - a[1]).slice(0, 3).filter((x) => x[1] > 1);
    if (busiest.length) out.push({ q: `Which months have the most ${kind}?`, a: `${join(busiest.map(([m, n]) => `${m} (${n})`))}, going by the ${races.length} upcoming ${kind} we list.` });
    const nations = ["England", "Scotland", "Wales", "Northern Ireland"].map((n) => ({ n, k: races.filter((r) => nationOf(r) === n).length })).filter((x) => x.k);
    if (nations.length > 1) out.push({ q: `Where are the ${kind}?`, a: `${join(nations.map((x) => `${x.k} in ${x.n}`))}. Each race page shows running coaches and parkruns near the start.` });
  } else {
    out.push({ q: `When is the next running race in ${hub.name}?`, a: `${where(first)}.` });
    const parts = typeHubs().map((t) => ({ t, k: races.filter(t.match).length })).filter((x) => x.k).map((x) => `${kindOf(x.t)} (${x.k})`);
    if (parts.length) out.push({ q: `What distances can I race in ${hub.name}?`, a: `Coming up: ${join(parts)}. Some races offer more than one distance.` });
    const places = [...new Set(races.map((r) => CITIES.find((c) => c.slug === r.town)?.name).filter(Boolean) as string[])].sort();
    if (places.length > 1) out.push({ q: `Which towns in ${hub.name} have races coming up?`, a: `Races start in or near ${join(places.slice(0, 15))}${places.length > 15 ? ` and ${places.length - 15} other towns` : ""}.` });
  }
  return out;
}

/** One plain sentence about the race itself, for the event data: distances and start, nothing about this site. */
function describeRace(r: Race) {
  const d = r.distances.map((x) => (x === "Trail" ? "trail route" : /^\d/.test(x) ? x : x.toLowerCase()));
  const list = d.length > 1 ? `${d.slice(0, -1).join(", ")} and ${d.at(-1)}` : d[0];
  return `${r.name}: ${list}, starting in ${r.place}. Entry through the organiser’s official website.`;
}