import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { hasToolLinks, toolLinks } from "@/lib/tool-links";
import { Faqs, type Faq } from "@/components/Faqs";
import { onlineCounts } from "@/lib/online";

/**
 * Quick answers for the town Pilates pages, from our own listings (Dec 2026: "pilates near me" is the site's best
 * clicking search). Every answer is a count or a pointer the page itself backs up.
 */
function pilatesFaqs(city: City, topicSlug: string, stats: Record<string, TownStats>, count: number, onlinePilates: number): Faq[] {
  const s = stats[city.slug];
  const reformer = s?.topics["reformer-pilates"] ?? 0;
  const mat = s?.topics.pilates ?? 0;
  const prenatal = s?.topics["pre-post-natal"] ?? 0;
  const nearestReformer = nearbyTowns(city, stats, 1, "reformer-pilates")[0];
  const faqs: Faq[] = [];
  if (topicSlug === "pilates") {
    faqs.push({ q: `How many Pilates classes are there in ${city.name}?`, a: `We list ${count} independent Pilates instructors and studios within ${TOWN_RADIUS} miles of ${city.name}, nearest first. Each one's own website has their class times.` });
    faqs.push({
      q: `Is there reformer Pilates in ${city.name}?`,
      a: reformer >= MIN_TRAINERS
        ? `Yes. ${reformer} of the studios and instructors around ${city.name} list reformer Pilates, and they have their own page on ${SITE_NAME}.`
        : reformer > 0
          ? `A few: ${reformer} listed around ${city.name} offer reformer Pilates.${nearestReformer ? ` ${nearestReformer.name} is the nearest town with more.` : ""}`
          : `None of the studios we list around ${city.name} mention reformer Pilates yet.${nearestReformer ? ` The nearest town with reformer studios is ${nearestReformer.name}.` : ""}`,
    });
  } else {
    faqs.push({ q: `How many reformer Pilates studios are in ${city.name}?`, a: `We list ${count} independent studios and instructors offering reformer Pilates within ${TOWN_RADIUS} miles of ${city.name}, nearest first.` });
    if (mat > count) faqs.push({ q: `Are there mat Pilates classes in ${city.name} too?`, a: `Yes. ${mat} instructors and studios around ${city.name} list Pilates in all, and many mat classes need nothing but you. Mat is often the gentler start.` });
  }
  if (prenatal) faqs.push({ q: `Can I find pregnancy or postnatal Pilates in ${city.name}?`, a: `${prenatal} trainers around ${city.name} list pre and postnatal training. Check with your GP or midwife first, and ask the instructor what pre and postnatal qualification they hold.` });
  if (onlinePilates) faqs.push({ q: `Can I do Pilates online from ${city.name}?`, a: `Yes. ${onlinePilates} UK Pilates instructors on ${SITE_NAME} also teach online, in live video classes, recordings or one-to-ones.` });
  faqs.push({ q: "Is Pilates good for beginners?", a: "Yes. Most studios run beginners, foundations or all-levels classes. Tell the instructor about any injury, back pain or pregnancy before the class, and arrive a few minutes early." });
  return faqs;
}
import { SearchLayout } from "@/components/SearchLayout";
import { FurtherOut } from "@/components/FurtherOut";
import { RaceSection } from "@/components/RaceList";
import Link from "next/link";
import { RACE_RADIUS, racesNear, townRacesIndexable } from "@/lib/races";
import { parseFilters, type RawParams } from "@/lib/filters";
import { SITE_NAME, abs, titleYear, fitTitle, seoTitle } from "@/lib/site";
import { AREA_RADIUS, areaBy, areasIn, type Area } from "@/lib/areas";
import { allAreaStats, allTownStats, areaIndexable, areaKey, countySlug, linkableTopics, nearbyTopicTowns, nearbyTowns, townTopicIndexable, type AreaStats, type TownStats } from "@/lib/stats";
import type { City } from "@/lib/taxonomy";
import { CITIES } from "@/lib/taxonomy";
import { MIN_TRAINERS, TOPIC_INTROS, TOWN_RADIUS, topicBySlug, topicLower, topicParam, type Topic } from "@/lib/topics";
import { cachedSearch } from "@/lib/trainers";
import { spotsFor } from "@/lib/train-spots";
import { articlesForTopics } from "@/lib/articles";
import { hyroxTowns } from "@/lib/hyrox-towns";
import { HYROX_TOPICS, hyroxEvents } from "@/lib/hyrox";

type Props = { params: Promise<{ city: string; topic: string }>; searchParams: Promise<RawParams> };

async function load(citySlug: string, topicSlug: string) {
  const city = CITIES.find((c) => c.slug === citySlug);
  const topic = topicBySlug(topicSlug);
  if (!city || !topic) return null;
  const stats = await allTownStats();
  const count = stats[city.slug]?.topics[topic.slug] ?? 0;
  // Only towns with enough real trainers get a page for a specialism.
  if (count < MIN_TRAINERS) return null;
  return { city, topic, stats, count };
}

/** A neighbourhood inside a big city (Clapham, Didsbury, Edgbaston) shares this route with specialisms. Slugs never overlap. */
async function loadArea(citySlug: string, slug: string) {
  const city = CITIES.find((c) => c.slug === citySlug);
  const area = areaBy(citySlug, slug);
  if (!city || !area) return null;
  const stats = await allAreaStats();
  const s = stats[areaKey(area)];
  if (!s?.total) return null;
  return { city, area, s, stats };
}

function describeArea(area: Area, city: City, s: AreaStats) {
  const top = Object.entries(s.topics)
    .map(([slug, n]) => ({ t: topicBySlug(slug), n }))
    .filter((x) => x.t && x.n >= MIN_TRAINERS)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((x) => `${topicLower(x.t!.name)} (${x.n})`);
  const parts = [`${s.total} independent ${s.total === 1 ? "trainer is" : "trainers are"} listed within ${AREA_RADIUS} miles of ${area.name}.`];
  if (top.length) parts.push(`Most common specialisms nearby: ${top.join(", ")}.`);
  if (s.online) parts.push(`${s.online} also coach online.`);
  parts.push(`For the whole of ${city.name}, see every trainer within ${TOWN_RADIUS} miles.`);
  return parts.join(" ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, topic } = await params;
  const a = await loadArea(city, topic);
  if (a)
    return {
      title: fitTitle(
        `Personal trainers in ${a.area.name}, ${a.city.name} (${titleYear()}): ${a.s.total} near you`,
        `Personal trainers in ${a.area.name}, ${a.city.name}: ${a.s.total} near you`,
        // Some area names already say the city ("Manchester city centre").
        `Personal trainers in ${a.area.name}: ${a.s.total} near you`,
        `Personal trainers in ${a.area.name}`,
      ),
      description: `Compare ${a.s.total} independent personal trainers and coaches within ${AREA_RADIUS} miles of ${a.area.name}, ${a.city.name}. Free to browse, contact them direct.`,
      alternates: { canonical: `/locations/${a.city.slug}/${a.area.slug}` },
      robots: areaIndexable(a.s) ? undefined : { index: false, follow: true },
    };
  const d = await load(city, topic);
  if (!d) return {};
  return {
    // "pilates near me" is the site's best clicking search (Search Console, Dec 2026), and people look for Pilates
    // "classes" rather than "instructors", so the two Pilates specialisms are titled in those words.
    title:
      d.topic.slug === "pilates"
        ? seoTitle(`Pilates classes in ${d.city.name} (${titleYear()}): ${d.count} near you`)
        : d.topic.slug === "reformer-pilates"
          ? seoTitle(`Reformer Pilates in ${d.city.name} (${titleYear()}): ${d.count} studios`)
          : // Longest wording that fits: 1,424 of these ran past 60 characters and lost the count (crawl, 22 Dec 2026).
            fitTitle(
              `${d.topic.people} in ${d.city.name} (${titleYear()}): compare ${d.count} near you`,
              `${d.topic.people} in ${d.city.name}: compare ${d.count} near you`,
              `${d.topic.people} in ${d.city.name}: ${d.count} near you`,
              `${d.topic.people} in ${d.city.name}: ${d.count}`,
              `${d.topic.people} in ${d.city.name}`,
            ),
    description: `${d.count} independent trainers in and around ${d.city.name} ${d.topic.kind === "home" ? "will come to your home to train you" : d.topic.kind === "gender" ? "are women or run women-only sessions" : `list ${topicLower(d.topic.name)} as a specialism`}. Free to browse, no sign-up, contact them direct.`,
    alternates: { canonical: `/locations/${d.city.slug}/${d.topic.slug}` },
    // Shown to visitors, but only indexed when enough of these trainers are based in this town rather than a neighbour.
    robots: townTopicIndexable(d.stats[d.city.slug], d.topic.slug) ? undefined : { index: false, follow: true },
  };
}

export default async function TownTopicPage({ params, searchParams }: Props) {
  const p = await params;
  const a = await loadArea(p.city, p.topic);
  if (a) return <AreaPage {...a} sp={await searchParams} />;
  const d = await load(p.city, p.topic);
  if (!d) notFound();
  const { city, topic, stats, count } = d;
  const sp = await searchParams;
  // The specialism is fixed by the URL. Filters and paging carry on from the town page.
  const [key, value] = topicParam(topic);
  const forced: RawParams = { ...sp, [key]: value };
  const f = { ...parseFilters(forced), radius: sp.radius ? parseFilters(forced).radius : TOWN_RADIUS };
  const extras = (stats[city.slug]?.extras ?? []).filter((t) =>
    topic.kind === "home" ? t.home_visits : topic.kind === "gender" ? t.gender === "female" : topic.kind === "style" ? t.styles.includes(topic.slug) : t.goals.includes(topic.slug),
  );
  const { trainers, total } = await cachedSearch({ ...f, lat: city.lat, lng: city.lng });
  const others = linkableTopics(stats[city.slug]).filter((x) => x.topic.slug !== topic.slug);
  const nearby = nearbyTopicTowns(city, stats, topic.slug);
  const cityAreas = areasIn(city.slug);
  const areaStats = cityAreas.length ? await allAreaStats() : {};
  const areas = cityAreas.filter((x) => areaIndexable(areaStats[areaKey(x)]));
  const online = trainers.filter((t) => t.online).length;
  const hyroxHere = HYROX_TOPICS.has(topic.slug) && (await hyroxTowns()).some((t) => t.city.slug === city.slug);
  const pilates = (topic.slug === "pilates" || topic.slug === "reformer-pilates") && !Object.keys(sp).length
    ? pilatesFaqs(city, topic.slug, stats, count, (await onlineCounts()).pilates ?? 0)
    : null;

  return (
    <>
      <SearchLayout
        crumbs={[
          { name: city.county, href: `/counties/${countySlug(city.county)}` },
          { name: city.name, href: `/locations/${city.slug}` },
          { name: topic.name, href: `/locations/${city.slug}/${topic.slug}` },
        ]}
        title={`${topic.people} in ${city.name}`}
        updated={new Date()}
        subtitle={`${count} independent trainers ${extras.length ? "around" : `within ${TOWN_RADIUS} miles of`} ${city.name} ${topic.kind === "home" ? "will come to your home, or train you in a local park" : topic.kind === "gender" ? "are women or run women-only sessions, going by their own websites" : `list ${topicLower(topic.name)} as a specialism`}${online ? `, and ${online} of those on this page also coach online` : ""}.`}
        intro={!Object.keys(sp).length && <TownTopicIntro city={city} topic={topic} s={stats[city.slug]} count={count} />}
        aboutTitle={`About ${topicLower(topic.name)} in ${city.name}`}
        filters={f}
        action={`/locations/${city.slug}`}
        hideLocation
        trainers={trainers}
        total={total}
        params={forced}
        origin={city.name}
        after={!Object.keys(sp).length && <FurtherOut town={city.name} radius={TOWN_RADIUS} trainers={extras} />}
        footer={
          <>
          {topic.slug === "running" && (
            <RaceSection
              eyebrow="Something to train for"
              title={`Races near ${city.name}`}
              intro={<p>Marathons, half marathons and 10Ks starting within {RACE_RADIUS} miles of {city.name}, soonest first. <Link href="/races" className="underline decoration-line underline-offset-2 hover:text-accent">See every UK race we list</Link>{townRacesIndexable(city) && <> or <Link href={`/locations/${city.slug}/races`} className="underline decoration-line underline-offset-2 hover:text-accent">all races near {city.name}</Link></>}.</p>}
              races={racesNear(city).slice(0, 12)}
              from={city}
            />
          )}
          {pilates && <Faqs title={`${topic.name} in ${city.name}: quick answers`} faqs={pilates} />}
          <LinkSections>
            <LinkList
              title={`${topic.name} in nearby towns`}
              items={nearby.map((c) => ({ href: `/locations/${c.slug}/${topic.slug}`, label: c.name, count: stats[c.slug]?.topics[topic.slug] }))}
            />
            <LinkList
              title={`More specialisms in ${city.name}`}
              items={others.map((x) => ({ href: `/locations/${city.slug}/${x.topic.slug}`, label: x.topic.people, count: x.count }))}
            />
            <LinkList
              title={`Personal trainers by area of ${city.name}`}
              items={areas.map((x) => ({ href: `/locations/${city.slug}/${x.slug}`, label: x.name, count: areaStats[areaKey(x)]?.total }))}
            />
            <LinkList
              title="Across the UK"
              items={[
                { href: `/specialisms/${topic.slug}`, label: `${topic.people} in every town` },
                ...(topic.slug === "pilates" || topic.slug === "reformer-pilates" ? [{ href: "/data/pilates-hotspots", label: "The UK’s Pilates hotspots, ranked" }] : []),
                ...(hyroxHere ? [{ href: `/locations/${city.slug}/hyrox`, label: `HYROX training in ${city.name}` }] : []),
                ...(HYROX_TOPICS.has(topic.slug) && hyroxEvents().length ? [{ href: "/hyrox", label: "HYROX UK: dates, stations and coaches" }] : []),
              ]}
            />
            <LinkList title="Before you book" items={articlesForTopics([topic.slug], 3).map((g) => ({ href: `/articles/${g.slug}`, label: g.headline }))} />
            {hasToolLinks(topic.slug) && <LinkList title="Free tools" items={toolLinks(topic.slug)} />}
          </LinkSections>
          </>
        }
      />
      <JsonLd data={itemList(trainers.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />
    </>
  );
}

/** Local numbers first, then the general note on the specialism, so each town's page says something of its own. */
function TownTopicIntro({ city, topic, s, count }: { city: City; topic: Topic; s: TownStats; count: number }) {
  const own = s.ownTopics[topic.slug] ?? 0;
  const share = s.total ? Math.round((count / s.total) * 100) : 0;
  const reformer = topic.slug === "pilates" ? (s.topics["reformer-pilates"] ?? 0) : 0;
  const parts: string[] = [];
  if (own && own < count) parts.push(`${own} of the ${count} are based closer to ${city.name} than to any other town we cover. The rest are a short trip away.`);
  if (share) parts.push(`That is ${share}% of the ${s.total} trainers listed around ${city.name}.`);
  if (reformer >= MIN_TRAINERS) parts.push(`${reformer} of them run reformer classes.`);
  return (
    <>
      {parts.length > 0 && <p>{parts.join(" ")}</p>}
      <TownLink city={city} total={s.total} />
      {TOPIC_INTROS[topic.slug] && <p>{TOPIC_INTROS[topic.slug]}</p>}
    </>
  );
}

/** In-sentence link up to the town page, so Google and visitors both see it as the main page for that town. */
function TownLink({ city, total }: { city: City; total: number }) {
  if (!total) return null;
  return (
    <p>
      Not sure what you need yet? Compare all {total.toLocaleString("en-GB")}{" "}
      <Link href={`/locations/${city.slug}`} className="underline decoration-line underline-offset-2 hover:text-accent">personal trainers in {city.name}</Link>
      {spotsFor(city.slug) ? ", and see parks, routes and tracks to train at." : "."}
    </p>
  );
}

async function AreaPage({ city, area, s, stats, sp }: NonNullable<Awaited<ReturnType<typeof loadArea>>> & { sp: RawParams }) {
  const f = { ...parseFilters(sp), radius: sp.radius ? parseFilters(sp).radius : AREA_RADIUS };
  const { trainers, total } = await cachedSearch({ ...f, lat: area.lat, lng: area.lng });
  const town = (await allTownStats())[city.slug];
  const others = areasIn(city.slug)
    .filter((x) => x.slug !== area.slug && areaIndexable(stats[areaKey(x)]))
    .map((x) => ({ x, d: Math.hypot(x.lat - area.lat, (x.lng - area.lng) * 0.62) }))
    .sort((p, q) => p.d - q.d)
    .slice(0, 10)
    .map(({ x }) => x);
  return (
    <>
      <SearchLayout
        crumbs={[
          { name: city.county, href: `/counties/${countySlug(city.county)}` },
          { name: city.name, href: `/locations/${city.slug}` },
          { name: area.name, href: `/locations/${city.slug}/${area.slug}` },
        ]}
        title={`Personal trainers in ${area.name}`}
        updated={new Date()}
        subtitle={describeArea(area, city, s)}
        intro={!Object.keys(sp).length && town && <TownLink city={city} total={town.total} />}
        filters={f}
        action={`/locations/${city.slug}/${area.slug}`}
        hideLocation
        trainers={trainers}
        total={total}
        params={sp}
        origin={area.name}
        footer={
          <LinkSections>
            <LinkList
              title={`Nearby in ${city.name}`}
              items={others.map((x) => ({ href: `/locations/${city.slug}/${x.slug}`, label: x.name, count: stats[areaKey(x)]?.total }))}
            />
            <LinkList title={`All of ${city.name}`} items={[{ href: `/locations/${city.slug}`, label: `Personal trainers in ${city.name}`, count: town?.total }]} />
          </LinkSections>
        }
      />
      <JsonLd data={itemList(trainers.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />
    </>
  );
}
