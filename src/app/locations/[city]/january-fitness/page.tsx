import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { RaceRows } from "@/components/RaceList";
import { TrainerCard } from "@/components/TrainerCard";
import { NYD_PARKRUN_MILES, januaryGroups, januaryIndexable, januaryRacesNear, januaryYear, newYearParkrunsNear, springRacesNear } from "@/lib/january";
import { PARKRUN_RADIUS, parkrunUrl, parkrunsNear, ukParkruns } from "@/lib/parkrun";
import { festiveOver } from "@/lib/festive-parkruns";
import { RACE_RADIUS, townRacesIndexable } from "@/lib/races";
import { spotsFor } from "@/lib/train-spots";
import { abs, fitTitle } from "@/lib/site";
import { areasIn } from "@/lib/areas";
import { allAreaStats, allTownStats, areaIndexable, areaKey, countySlug, nearbyTowns, townTopicIndexable } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { TOWN_RADIUS, topicLower } from "@/lib/topics";
import { cachedSearch, type TrainerSummary } from "@/lib/trainers";

export const revalidate = 21600;

type Props = { params: Promise<{ city: string }> };

const PER_GROUP = 4;
/** Places anyone can turn up to. Tracks and pools usually charge, so they stay on the town page. */
const FREE_KINDS = new Set(["park", "route", "hills", "gym"]);
const shortDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" });
const miles = (m: number) => (m < 1 ? "under a mile" : `${Math.round(m)} ${Math.round(m) === 1 ? "mile" : "miles"}`);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

async function load(slug: string) {
  const city = CITIES.find((c) => c.slug === slug);
  if (!city) return null;
  const stats = await allTownStats();
  const s = stats[city.slug];
  const groups = januaryGroups(s);
  // A town with nobody in any of the January groups has nothing to add to its own town page.
  if (!s?.total || !groups.length) return null;
  return { city, stats, s, groups };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).city);
  if (!d) return {};
  const { city, s, groups } = d;
  const y = januaryYear();
  // Names as many kinds of help as Google will show (every one of these was cut off, crawl of 22 Dec 2026).
  const describe = (n: number) =>
    `Starting in January? Compare ${s.total} personal trainers around ${city.name}${n ? `: ${list(groups.slice(0, n).map((g) => `${g.count} for ${g.short}`))}` : ""}. Plus free parkruns and races near you.`;
  return {
    // Worded the way people search in the new year, naming only what this town's page has.
    title: fitTitle(
      `Get fit in ${city.name}, January ${y}: ${groups.some((g) => g.topic.slug === "pilates") ? "PTs, Pilates" : "PTs"} and parkruns`,
      `Get fit in ${city.name}, January ${y}: PTs and parkruns`,
      `Get fit in ${city.name}, January ${y}`,
    ),
    description: [4, 3, 2, 1, 0].map(describe).find((t) => t.length <= 158) ?? describe(0),
    alternates: { canonical: `/locations/${city.slug}/january-fitness` },
    robots: januaryIndexable(s) ? undefined : { index: false, follow: true },
  };
}

export default async function JanuaryTownPage({ params }: Props) {
  const d = await load((await params).city);
  if (!d) notFound();
  const { city, stats, s, groups } = d;
  const y = januaryYear();
  const town = city.name;
  const base = `/locations/${city.slug}`;

  const [events, ...found] = await Promise.all([
    ukParkruns(),
    ...groups.map((g) =>
      cachedSearch({
        lat: city.lat,
        lng: city.lng,
        radius: TOWN_RADIUS,
        ...(g.topic.kind === "style" ? { styles: [g.topic.slug] } : { goals: [g.topic.slug] }),
      }).catch(() => ({ trainers: [] as TrainerSummary[], total: 0 })),
    ),
  ]);
  // Each trainer shows once, in the first group they fit, so the page isn't the same four faces over and over.
  const seen = new Set<string>();
  const sections = groups.map((g, i) => {
    const picks = found[i].trainers.filter((t) => !seen.has(t.id)).slice(0, PER_GROUP);
    picks.forEach((t) => seen.add(t.id));
    // Links to the town's own page for the specialism, or to the whole town where that page is kept out of Google.
    return { ...g, picks, href: townTopicIndexable(s, g.topic.slug) ? `${base}/${g.topic.slug}` : null };
  }).filter((x) => x.picks.length);
  const shown = sections.flatMap((x) => x.picks);

  const parkruns = parkrunsNear(city, events);
  const nyd = newYearParkrunsNear(city, events);
  const races = januaryRacesNear(city);
  const cityAreas = areasIn(city.slug);
  const areaStats = cityAreas.length ? await allAreaStats() : {};
  const areas = cityAreas.filter((x) => areaIndexable(areaStats[areaKey(x)]));
  const nydRaces = races.filter((r) => r.date === `${y}-01-01`);
  const spring = springRacesNear(city).slice(0, 5);
  const spots = spotsFor(city.slug);
  const newYearPast = festiveOver();
  const nearby = nearbyTowns(city, stats, 6).filter((c) => januaryIndexable(stats[c.slug]));

  const faqs: { q: string; a: string }[] = [];
  faqs.push({
    q: `Where can I start getting fit in ${town} in January?`,
    a: `We list ${plural(s.total, "independent trainer")} in and around ${town}: ${list(groups.map((g) => `${g.count} ${topicLower(g.topic.people)}`))}.${s.extras.length ? ` That counts everyone within ${TOWN_RADIUS} miles plus ${s.extras.length} based a little further out who have ${town} as their nearest town.` : ""}${s.homeVisits ? ` ${s.homeVisits} will come to your home.` : ""}${parkruns?.total ? ` There ${parkruns.total === 1 ? "is 1 free parkrun" : `are ${parkruns.total} free parkruns`} within ${PARKRUN_RADIUS} miles every Saturday.` : ""}`,
  });
  if (nyd.length)
    faqs.push({
      q: `Is there a parkrun near ${town} on New Year's Day?`,
      a: `Yes. ${plural(nyd.length, "parkrun")} within ${NYD_PARKRUN_MILES} miles of ${town} ${nyd.length === 1 ? "has" : "have"} said ${nyd.length === 1 ? "it is" : "they are"} on for New Year's Day ${y}: ${list(nyd.slice(0, 5).map((x) => `${x.event.name} (${miles(x.miles)})`))}. Check the event's own page for the start time before you go.`,
    });
  if (races.length)
    faqs.push({
      q: `Are there any races near ${town} in January?`,
      a: `Yes. ${list(races.slice(0, 4).map((r) => r.name))} ${races.length === 1 ? "starts" : "start"} within ${RACE_RADIUS} miles of ${town} in January ${y}. Each race's page has the date, a countdown and a link to enter.`,
    });
  if (spring.length)
    faqs.push({
      q: `Which races near ${town} could I train for if I start in January?`,
      a: `${list(spring.slice(0, 3).map((r) => `${r.name} (${shortDate(r.date!)})`))} ${spring.length === 1 ? "is" : "are"} within ${RACE_RADIUS} miles of ${town} and at least eight weeks away, with a 5K or 10K to enter. Our race pages say when to start training.`,
    });
  if (spots)
    faqs.push({
      q: `Where can I train for free in ${town}?`,
      a: `${list(spots.spots.filter((x) => FREE_KINDS.has(x.kinds[0])).slice(0, 4).map((x) => x.name))} are good places to start${parkruns?.total ? `, and parkrun is free every Saturday` : ""}.`,
    });
  const beginners = s.topics.confidence ?? 0;
  faqs.push({
    q: `Is January a good time to start with a personal trainer?`,
    a: `Yes, and it's a popular time to start, so trainers' diaries fill up. Message two or three as early in the month as you can and ask about qualifications, insurance and what a first session involves.${beginners ? ` ${plural(beginners, "trainer")} near ${town} ${beginners === 1 ? "lists" : "list"} working with beginners.` : ""}${s.online ? ` Online coaching is an option too: ${s.online} of the trainers around ${town} also coach online.` : ""}`,
  });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <JsonLd data={itemList(shown.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />

      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: city.county, href: `/counties/${countySlug(city.county)}` },
              { name: town, href: base },
              { name: `January ${y}`, href: `${base}/january-fitness` },
            ]}
          />
          <p className="eyebrow mt-6 text-accent">New year, {town}</p>
          <h1 className="display mt-3 text-4xl sm:text-6xl">January fitness in {town}</h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            Everything local to start {y} with: {list(groups.map((g) => `${g.count} ${topicLower(g.topic.people)}`))} in and around {town},
            {parkruns?.total ? ` ${plural(parkruns.total, "free Saturday parkrun")} nearby` : " the nearest free parkrun"}
            {races.length ? ` and ${plural(races.length, "January race")} to aim for` : ""}.
          </p>
          <ul className="mt-8 grid max-w-4xl grid-cols-2 border-t-2 border-ink sm:grid-cols-4">
            {groups.map((g) => (
              <li key={g.topic.slug} className="border-b border-line py-3 pr-3 odd:border-r even:pl-3 sm:border-b-0 sm:border-r sm:last:border-r-0 sm:[&:not(:first-child)]:pl-3">
                <a href={`#${g.topic.slug}`} className="block hover:text-accent">
                  <span className="display block text-3xl tabular-nums">{g.count}</span>
                  <span className="text-sm font-semibold">{g.topic.people}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {sections.map((g) => (
        <section key={g.topic.slug} id={g.topic.slug} className="scroll-mt-24 border-b border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="display text-2xl sm:text-3xl">{g.heading}</h2>
                <p className="mt-2 max-w-2xl text-muted">{g.blurb}</p>
              </div>
              <Link href={g.href ?? base} className="btn-ghost text-sm">
                {g.href ? `All ${g.count} near ${town}` : `Every trainer near ${town}`}
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {g.picks.map((t) => (
                <li key={t.id}>
                  <TrainerCard t={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 lg:grid-cols-2 lg:gap-16">
          {parkruns && (parkruns.closest.length > 0 || parkruns.nearest) && (
            <div>
              <p className="eyebrow text-accent">Free, every Saturday</p>
              <h2 className="display mt-3 text-2xl">parkruns near {town}</h2>
              <p className="mt-3 max-w-xl text-sm text-muted">
                A free, timed 5k you can walk, jog or run. It’s the easiest way to get out of the house on a January Saturday.
              </p>
              <ul className="mt-4 border-t border-line">
                {(parkruns.closest.length ? parkruns.closest : [parkruns.nearest!]).map((x) => (
                  <li key={x.event.slug}>
                    <a href={parkrunUrl(x.event)} rel="noopener" target="_blank" className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm font-medium hover:border-accent hover:text-accent">
                      <span className="min-w-0">{x.event.name}</span>
                      <span className="shrink-0 tabular-nums text-muted">{miles(x.miles)}</span>
                    </a>
                  </li>
                ))}
              </ul>
              {nyd.length > 0 && (
                <>
                  <h3 className="mt-8 font-semibold">On for New Year’s Day</h3>
                  <ul className="mt-2 border-t border-line">
                    {nyd.slice(0, 5).map((x) => (
                      <li key={x.event.slug}>
                        <a href={parkrunUrl(x.event)} rel="noopener" target="_blank" className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm font-medium hover:border-accent hover:text-accent">
                          <span className="min-w-0">{x.event.name}</span>
                          <span className="shrink-0 tabular-nums text-muted">{miles(x.miles)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm">
                    <Link href="/new-years-day-parkruns" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">Every parkrun on New Year’s Day</Link>
                  </p>
                </>
              )}
              <p className="mt-4 text-xs text-muted">Straight-line distances from the centre of {town}. LocalPT isn’t connected to parkrun.</p>
            </div>
          )}
          <div>
            <p className="eyebrow text-accent">Something to aim for</p>
            <h2 className="display mt-3 text-2xl">January races near {town}</h2>
            {races.length ? (
              <>
                <p className="mt-3 max-w-xl text-sm text-muted">
                  Races starting within {RACE_RADIUS} miles of {town} in January {y}
                  {nydRaces.length ? `, ${nydRaces.length === 1 ? "one" : nydRaces.length} of them on New Year’s Day` : ""}. Dates checked on each organiser’s own site.
                </p>
                <RaceRows races={races} from={city} />
              </>
            ) : spring.length ? (
              <p className="mt-3 max-w-xl text-sm text-muted">
                {newYearPast ? "There are no more January races" : "We don’t list a January race"} within {RACE_RADIUS} miles of {town}, but the spring ones below leave you time to train.
              </p>
            ) : (
              <p className="mt-3 max-w-xl text-sm text-muted">
                We don’t list a race within {RACE_RADIUS} miles of {town} in January yet. A spring 10K or half is a good target to train for over the winter:{" "}
                <Link href="/races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">see every UK race we list</Link>.
              </p>
            )}
            {spring.length > 0 && (
              <>
                <h3 className="mt-8 font-semibold">Start now, race this spring</h3>
                <p className="mt-1 max-w-xl text-sm text-muted">Races with a 5K or 10K, all at least eight weeks away, so there is time to build up.</p>
                <RaceRows races={spring} from={city} />
              </>
            )}
            <p className="mt-4 text-sm">
              {townRacesIndexable(city) ? (
                <Link href={`${base}/races`} className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">All races near {town}</Link>
              ) : (
                <Link href="/races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">Every UK race we list</Link>
              )}
              {!newYearPast && (
                <>
                  {" "}or <Link href="/new-years-day-races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">New Year’s Eve and New Year’s Day races</Link>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {spots && (
        <section className="border-b border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <p className="eyebrow text-accent">Free places to start</p>
            <h2 className="display mt-3 text-2xl sm:text-3xl">Where to train in {town}</h2>
            <p className="mt-2 max-w-2xl text-muted">{spots.lead}</p>
            <ul className="mt-6 max-w-4xl border-t border-ink">
              {spots.spots.filter((x) => FREE_KINDS.has(x.kinds[0])).slice(0, 4).map((x) => (
                <li key={x.name} className="grid gap-x-8 gap-y-1 border-b border-line py-3.5 sm:grid-cols-[15rem_minmax(0,1fr)] sm:items-baseline">
                  <a href={x.url} rel="noopener" target="_blank" className="font-semibold hover:text-accent">{x.name}</a>
                  <span className="text-sm text-muted">{x.note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link href={base} className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">Personal trainers in {town}, and more places to train</Link>
            </p>
          </div>
        </section>
      )}

      <section>
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="display text-2xl">Starting in January: questions</h2>
          <dl className="mt-4 max-w-3xl border-t border-line">
            {faqs.map((f) => (
              <div key={f.q} className="border-b border-line py-4">
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1.5 text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-muted">
            Read next: <Link href="/articles/starting-with-a-personal-trainer-in-january" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">starting with a personal trainer in January</Link>.
          </p>
        </div>
      </section>

      <LinkSections>
          <LinkList title={`Everyone in ${town}`} items={[{ href: base, label: `All personal trainers in ${town}`, count: s.total }]} />
          <LinkList title={`Areas of ${town}`} items={areas.map((x) => ({ href: `${base}/${x.slug}`, label: x.name, count: areaStats[areaKey(x)]?.total }))} />
          <LinkList title="January in nearby towns" items={nearby.map((c) => ({ href: `/locations/${c.slug}/january-fitness`, label: c.name }))} />
          <LinkList title="Across the UK" items={[{ href: "/january-fitness", label: "January fitness in every town" }, { href: "/online", label: "Online coaches" }]} />
      </LinkSections>
    </>
  );
}
