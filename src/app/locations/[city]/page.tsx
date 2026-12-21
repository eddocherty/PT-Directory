import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, collectionPage, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { SearchLayout } from "@/components/SearchLayout";
import { TownGuide } from "@/components/TownGuide";
import { FurtherOut } from "@/components/FurtherOut";
import { parseFilters, type RawParams } from "@/lib/filters";
import { toolLinks } from "@/lib/tool-links";
import { abs, titleYear, seoTitle } from "@/lib/site";
import { areasIn } from "@/lib/areas";
import { parkrunsNear, ukParkruns } from "@/lib/parkrun";
import { allAreaStats, allTownStats, areaKey, countySlug, describeTown, liveSpecialisms, liveTopics, nearbyTowns, townIndexable } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { januaryGroups, januaryYear } from "@/lib/january";
import { TOWN_RADIUS, topicLower } from "@/lib/topics";
import { cachedSearch } from "@/lib/trainers";

type Props = { params: Promise<{ city: string }>; searchParams: Promise<RawParams> };

const hasFilters = (sp: RawParams) => Object.values(sp).some((v) => (Array.isArray(v) ? v.length : v));

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { city: slug } = await params;
  const city = CITIES.find((c) => c.slug === slug);
  if (!city) return {};
  const s = (await allTownStats())[slug];
  const n = s?.total ?? 0;
  // Only the kinds of training this town's trainers actually list.
  const kinds = ["1-2-1", ...(s?.topics.bootcamp ? ["small group"] : []), ...(s?.homeVisits ? ["at-home"] : [])];
  const top = s ? liveSpecialisms(s).slice(0, 3).map((x) => topicLower(x.topic.name)) : [];
  const kindList = kinds.length > 1 ? `${kinds.slice(0, -1).join(", ")} or ${kinds.at(-1)}` : kinds[0];
  // Written for the "personal trainer near me" searches these pages show up for: the count, the town and what a
  // searcher gets (free to browse, no sign-up, contact trainers direct), all true for every town.
  return {
    title: seoTitle(n >= 3 ? `Personal trainers in ${city.name} (${titleYear()}): ${n} local PTs near you` : `Personal trainers in ${city.name} (${titleYear()})`),
    description: n
      ? `Compare ${n} independent personal trainers in and around ${city.name} for ${kindList} sessions. Free to browse, no sign-up, contact trainers direct.${top.length ? ` Popular here: ${top.join(", ")}.` : ""}`
      : `Independent personal trainers near ${city.name}, ${city.county}, plus UK online coaches.`,
    alternates: { canonical: `/locations/${city.slug}` },
    // Filtered views and empty towns are for visitors, not for Google.
    robots: hasFilters(await searchParams) || !townIndexable(s) ? { index: false, follow: true } : undefined,
  };
}

export default async function CityPage({ params, searchParams }: Props) {
  const { city: slug } = await params;
  const city = CITIES.find((c) => c.slug === slug);
  if (!city) notFound();
  const sp = await searchParams;
  // Town pages default to the town radius; a visitor can still widen it.
  const f = { ...parseFilters(sp), radius: sp.radius ? parseFilters(sp).radius : TOWN_RADIUS };
  const [{ trainers, total }, stats, events] = await Promise.all([
    cachedSearch({ ...f, lat: city.lat, lng: city.lng }),
    allTownStats(),
    ukParkruns(),
  ]);
  const s = stats[city.slug];
  const topics = s ? liveTopics(s) : [];
  const nearby = nearbyTowns(city, stats);
  const cityAreas = areasIn(city.slug);
  const areaStats = cityAreas.length ? await allAreaStats() : {};
  const areas = cityAreas.filter((x) => (areaStats[areaKey(x)]?.total ?? 0) > 0);
  // The list is read live from the directory, so the page really is current as of today.
  const now = new Date();

  return (
    <>
      <SearchLayout
        crumbs={[
          { name: city.county, href: `/counties/${countySlug(city.county)}` },
          { name: city.name, href: `/locations/${city.slug}` },
        ]}
        title={`Personal trainers in ${city.name}`}
        updated={now}
        subtitle={s && !hasFilters(sp) ? describeTown(city.name, s) : `Independent trainers within ${f.radius} miles of ${city.name}, nearest first.`}
        filters={f}
        action={`/locations/${city.slug}`}
        hideLocation
        trainers={trainers}
        total={total}
        params={sp}
        origin={city.name}
        after={s && !hasFilters(sp) && <FurtherOut town={city.name} radius={TOWN_RADIUS} trainers={s.extras} />}
        footer={
          <>
          {s && !hasFilters(sp) && <TownGuide city={city} s={s} parkruns={parkrunsNear(city, events)} nearby={nearby} />}
          <LinkSections>
            {areas.length > 0 && (
              <LinkList
                title={`Areas of ${city.name}`}
                items={areas.map((x) => ({ href: `/locations/${city.slug}/${x.slug}`, label: x.name, count: areaStats[areaKey(x)]?.total }))}
              />
            )}
            <LinkList
              title={`Specialisms in ${city.name}`}
              items={topics.map((x) => ({ href: `/locations/${city.slug}/${x.topic.slug}`, label: x.topic.people, count: x.count }))}
            />
            {januaryGroups(s).length > 0 && (
              <LinkList
                title={`New year in ${city.name}`}
                items={[{ href: `/locations/${city.slug}/january-fitness`, label: `January ${januaryYear()}: trainers, Pilates and parkruns` }]}
              />
            )}
            <LinkList title="Free tools" items={toolLinks()} />
            <LinkList
              title={`Towns near ${city.name}`}
              items={nearby.map((c) => ({ href: `/locations/${c.slug}`, label: c.name, count: stats[c.slug]?.total }))}
            />
          </LinkSections>
          </>
        }
      />
      <JsonLd data={itemList(trainers.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />
      <JsonLd data={collectionPage(`Personal trainers in ${city.name}`, abs(`/locations/${city.slug}`), now)} />
    </>
  );
}
