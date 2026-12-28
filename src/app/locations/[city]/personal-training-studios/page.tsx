import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs } from "@/components/Faqs";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { StudioRows } from "@/components/StudioRows";
import { exactMiles } from "@/lib/geocode";
import { abs, fitTitle } from "@/lib/site";
import { allTownStats, countySlug, linkableTopics } from "@/lib/stats";
import { STUDIO_FAQS } from "@/lib/studio-copy";
import { studioTowns } from "@/lib/studios";
import { TOWN_RADIUS } from "@/lib/topics";

export const revalidate = 21600;

type Props = { params: Promise<{ city: string }> };

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));
const away = (m: number) => (m < 1 ? "under a mile" : `${Math.round(m)} ${Math.round(m) === 1 ? "mile" : "miles"}`);

async function load(slug: string) {
  const towns = await studioTowns();
  const town = towns.find((t) => t.city.slug === slug);
  return town ? { city: town.city, studios: town.coaches, own: town.own, towns } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).city);
  if (!d) return {};
  const { city, studios } = d;
  const n = studios.length;
  return {
    title: fitTitle(
      `Personal training studios in ${city.name}: ${n} private gyms near you`,
      `Personal training studios in ${city.name}: ${n} near you`,
      `Personal training studios in ${city.name}: ${n}`,
      `Personal training studios in ${city.name}`,
    ),
    description: `Compare ${n} personal training studios and private gyms around ${city.name}: what each one offers and how far it is. Train by appointment with a coach. No sign-up.`,
    alternates: { canonical: `/locations/${city.slug}/personal-training-studios` },
  };
}

export default async function StudioTownPage({ params }: Props) {
  const d = await load((await params).city);
  if (!d) notFound();
  const { city, studios, own, towns } = d;
  const town = city.name;
  const base = `/locations/${city.slug}`;
  const s = (await allTownStats())[city.slug];
  const online = studios.filter((x) => x.online).length;
  const miles = new Map(studios.map((x) => [x.id, x.distance_miles]));
  const others = towns
    .filter((t) => t.city.slug !== city.slug)
    .map((t) => ({ ...t, miles: exactMiles(city, t.city) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 9);

  const faqs = [
    {
      q: `Where are the personal training studios in ${town}?`,
      a: `LocalPT lists ${studios.length} personal training studios and private gyms around ${town}${own < studios.length ? `, ${own} of them in ${town} itself or nearest to it` : ""}. The closest to the centre are ${list(studios.slice(0, 3).map((x) => x.name))}.${online ? ` ${online} of the ${studios.length} also ${online === 1 ? "coaches" : "coach"} online.` : ""}`,
    },
    ...STUDIO_FAQS,
  ];

  return (
    <>
      <JsonLd data={itemList(studios.map((x) => ({ url: abs(`/trainers/${x.slug}`), name: x.name })))} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { name: city.county, href: `/counties/${countySlug(city.county)}` },
              { name: town, href: base },
              { name: "Studios", href: `${base}/personal-training-studios` },
            ]}
          />
          <h1 className="display mt-6 text-4xl [overflow-wrap:anywhere] sm:text-6xl">Personal training studios in {town}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            {studios.length} studios and private gyms around {town} where you train by appointment with a coach, nearest first.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="display mb-3 text-3xl sm:text-4xl">Studios near {town}</h2>
        <p className="mb-6 max-w-2xl text-muted">
          Everyone within {TOWN_RADIUS} miles who trains people in a studio or private gym, plus any further out with {town} as their nearest town. The notes sum up what each one’s own page says.
        </p>
        <StudioRows studios={studios} where={(x) => `${x.city && x.city !== town ? `${x.city}, ` : ""}${away(miles.get(x.id) ?? 0)}`} />
        <p className="mt-4 max-w-3xl text-sm text-muted">Straight-line distances from the centre of {town}. Opening times and prices change, so check with the studio.</p>
        {s && (
          <p className="mt-8 max-w-2xl">
            Happy to train at home, outdoors or in a bigger gym too? See all {s.total.toLocaleString("en-GB")}{" "}
            <Link href={base} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">personal trainers in {town}</Link>.
          </p>
        )}
      </section>

      <Faqs title={`Personal training studios in ${town}: quick answers`} faqs={faqs} />

      <LinkSections>
        <LinkList title="Studios in nearby towns" items={others.map((t) => ({ href: `/locations/${t.city.slug}/personal-training-studios`, label: t.city.name, count: t.coaches.length }))} />
        <LinkList title={`More in ${town}`} items={(s ? linkableTopics(s) : []).slice(0, 9).map((x) => ({ href: `${base}/${x.topic.slug}`, label: x.topic.people, count: x.count }))} />
        <LinkList title="Across the UK" items={[{ href: "/personal-training-studios", label: "Personal training studios in every town" }]} />
      </LinkSections>
    </>
  );
}
