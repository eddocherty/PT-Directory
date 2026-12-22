import { titleYear, seoTitle } from "@/lib/site";
import { TOWN_RADIUS } from "@/lib/topics";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LinkList } from "@/components/LinkList";
import { JsonLd } from "@/components/JsonLd";
import { COUNTIES, allTownStats, countyBySlug, liveSpecialisms, townIndexable, townTopicIndexable, type TownStats } from "@/lib/stats";
import { TOPICS } from "@/lib/topics";

type County = NonNullable<ReturnType<typeof countyBySlug>>;

/**
 * County-wide facts built from the town stats. Each trainer counts once, under the town nearest to them ("own"),
 * so towns close together are not double counted. Search Console (18 Dec 2026) showed county pages crawled but
 * left out of Google as thin, so the page now says something of its own: real counts, the biggest towns and the
 * most common specialisms across the county.
 */
function countyFacts(county: County, stats: Record<string, TownStats | undefined>) {
  const towns = county.towns.map((t) => ({ t, own: stats[t.slug]?.own ?? 0 })).sort((a, b) => b.own - a.own || a.t.name.localeCompare(b.t.name));
  const total = towns.reduce((n, x) => n + x.own, 0);
  const topicTotals = new Map<string, number>();
  for (const t of county.towns) for (const [k, v] of Object.entries(stats[t.slug]?.ownTopics ?? {})) topicTotals.set(k, (topicTotals.get(k) ?? 0) + v);
  const specialisms = TOPICS.filter((x) => x.kind !== "gender")
    .map((topic) => ({ topic, count: topicTotals.get(topic.slug) ?? 0 }))
    .filter((x) => x.count >= 3)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  return { towns, total, specialisms };
}

const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

type Props = { params: Promise<{ county: string }> };

export const revalidate = 21600;

export function generateStaticParams() {
  return COUNTIES.map((c) => ({ county: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const county = countyBySlug((await params).county);
  if (!county) return {};
  const stats = await allTownStats();
  const towns = county.towns.map((t) => t.name);
  const listed = county.towns.some((t) => townIndexable(stats[t.slug]));
  const { total } = countyFacts(county, stats);
  return {
    title: seoTitle(total ? `Personal trainers in ${county.name} (${titleYear()}): ${total} local PTs` : `Personal trainers in ${county.name} (${titleYear()})`),
    description: `${total ? `${total} independent personal trainers` : "Independent personal trainers"} across ${county.name}: ${towns.slice(0, 6).join(", ")}${towns.length > 6 ? " and more" : ""}. Free to browse, no sign-up: pick a town and contact trainers direct.`,
    alternates: { canonical: `/counties/${county.slug}` },
    robots: listed ? undefined : { index: false, follow: true },
  };
}

export default async function CountyPage({ params }: Props) {
  const county = countyBySlug((await params).county);
  if (!county) notFound();
  const stats = await allTownStats();
  const towns = [...county.towns].sort((a, b) => (stats[b.slug]?.total ?? 0) - (stats[a.slug]?.total ?? 0) || a.name.localeCompare(b.name));
  const neighbours = COUNTIES.filter((c) => c.nation === county.nation && c.slug !== county.slug);
  const facts = countyFacts(county, stats);
  const busiest = facts.towns.filter((x) => x.own > 0).slice(0, 3);
  const faqs: { q: string; a: string }[] = [];
  if (facts.total) {
    faqs.push({
      q: `How many personal trainers are there in ${county.name}?`,
      a: `LocalPT lists ${facts.total} independent personal trainers and studios across ${county.name}${busiest.length ? `. The most are around ${join(busiest.map((x) => `${x.t.name} (${x.own})`))}` : ""}. Each trainer is counted once, under the town nearest to them.`,
    });
  }
  if (facts.specialisms.length) {
    faqs.push({
      q: `What kinds of training can I find in ${county.name}?`,
      a: `The most common specialisms among trainers in ${county.name} are ${join(facts.specialisms.map((x) => `${x.topic.name.toLowerCase()} (${x.count})`))}. Each town page lets you filter by specialism.`,
    });
  }
  if (facts.total) {
    faqs.push({
      q: `How do I find a personal trainer near me in ${county.name}?`,
      a: `Pick the town nearest to you below. Its page lists trainers within ${TOWN_RADIUS} miles, nearest first, with what each one offers and a link to contact them direct. It is free to browse and there is no sign-up.`,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ name: "Locations", href: "/locations" }, { name: county.name, href: `/counties/${county.slug}` }]} />
      <h1 className="display mt-5 text-4xl sm:text-6xl">Personal trainers in {county.name}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        {county.towns.length === 1 ? `We cover ${county.towns[0].name} in ${county.name}.` : `We cover ${county.towns.length} towns and cities in ${county.name}.`} Each town page lists independent trainers within {TOWN_RADIUS} miles, nearest first, plus anyone further out for whom it is the nearest town.
      </p>

      {facts.total > 0 && (
        <p className="mt-3 max-w-2xl text-muted">
          {facts.total} trainers listed across the county{facts.specialisms.length ? `, most often for ${join(facts.specialisms.slice(0, 3).map((x) => x.topic.name.toLowerCase()))}` : ""}.
        </p>
      )}

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {towns.map((t) => {
          const s = stats[t.slug];
          const top = s ? liveSpecialisms(s).slice(0, 3) : [];
          return (
            <div key={t.slug} className="flex flex-col border border-line p-5">
              <Link href={`/locations/${t.slug}`} className="group flex items-baseline justify-between gap-3">
                <span className="display text-2xl group-hover:text-accent">{t.name}</span>
                <Arrow className="h-4 w-4 text-muted group-hover:text-accent" />
              </Link>
              <p className="mt-1 text-sm text-muted">{s?.total ? `${s.total} trainers listed` : "No trainers listed yet"}</p>
              {top.length > 0 && (
                <ul className="mt-4 flex flex-col gap-1 text-sm">
                  {top.map((x) => (
                    <li key={x.topic.slug}>
                      {townTopicIndexable(s, x.topic.slug) ? <Link href={`/locations/${t.slug}/${x.topic.slug}`} className="hover:text-accent hover:underline">{x.topic.people}</Link> : x.topic.people}
                      <span className="text-muted"> ({x.count})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {faqs.length > 0 && (
        <div className="mt-14 max-w-3xl">
          <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
          <h2 className="display text-3xl">Personal trainers in {county.name}: quick answers</h2>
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

      <LinkList className="mt-14" title={`Other counties in ${county.nation}`} items={neighbours.map((c) => ({ href: `/counties/${c.slug}`, label: c.name }))} />
    </div>
  );
}
