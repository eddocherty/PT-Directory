import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, collectionPage, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { SearchLayout } from "@/components/SearchLayout";
import { TownGuide } from "@/components/TownGuide";
import { FurtherOut } from "@/components/FurtherOut";
import { parseFilters, type RawParams } from "@/lib/filters";
import { toolLinks } from "@/lib/tool-links";
import { abs } from "@/lib/site";
import { townDescription, townTitle } from "@/lib/town-snippet";
import { areasIn } from "@/lib/areas";
import { parkrunsNear, ukParkruns } from "@/lib/parkrun";
import { allAreaStats, allTownStats, areaKey, countySlug, describeTown, linkableTopics, nearbyTowns, townIndexable } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { januaryIndexable, januaryYear } from "@/lib/january";
import { hyroxTowns } from "@/lib/hyrox-towns";
import { studioTowns } from "@/lib/studios";
import { JanuaryTown } from "@/components/JanuaryLinks";
import { TOWN_RADIUS } from "@/lib/topics";
import { cachedSearch } from "@/lib/trainers";

type Props = { params: Promise<{ city: string }>; searchParams: Promise<RawParams> };

const hasFilters = (sp: RawParams) => Object.values(sp).some((v) => (Array.isArray(v) ? v.length : v));

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { city: slug } = await params;
  const city = CITIES.find((c) => c.slug === slug);
  if (!city) return {};
  const s = (await allTownStats())[slug];
  const n = s?.total ?? 0;
  return {
    title: townTitle(city.name, n),
    description: s && n
      ? townDescription(city.name, s)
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
  const [{ trainers, total }, stats, events, hyrox, studios] = await Promise.all([
    cachedSearch({ ...f, lat: city.lat, lng: city.lng }),
    allTownStats(),
    ukParkruns(),
    hyroxTowns(),
    studioTowns(),
  ]);
  const s = stats[city.slug];
  const hyroxHere = hyrox.find((t) => t.city.slug === city.slug);
  const studiosHere = studios.find((t) => t.city.slug === city.slug);
  const topics = s ? linkableTopics(s) : [];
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
        after={s && !hasFilters(sp) && (
          <>
            <JanuaryTown city={city} s={s} />
            <FurtherOut town={city.name} radius={TOWN_RADIUS} trainers={s.extras} />
          </>
        )}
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
              items={[
                ...topics.map((x) => ({ href: `/locations/${city.slug}/${x.topic.slug}`, label: x.topic.people, count: x.count })),
                ...(studiosHere ? [{ href: `/locations/${city.slug}/personal-training-studios`, label: "Personal training studios", count: studiosHere.coaches.length }] : []),
                ...(hyroxHere ? [{ href: `/locations/${city.slug}/hyrox`, label: "HYROX coaches", count: hyroxHere.coaches.length }] : []),
              ]}
            />
            {januaryIndexable(s) && (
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
