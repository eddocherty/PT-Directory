import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { SearchLayout } from "@/components/SearchLayout";
import { parseFilters, type RawParams } from "@/lib/filters";
import { HYROX_TOPICS, hyroxEvents } from "@/lib/hyrox";
import { abs, titleYear, seoTitle } from "@/lib/site";
import { allTownStats, ukCounts } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { MIN_TRAINERS, TOPICS, TOPIC_INTROS, lowerFirst, topicLower, topicBySlug, topicParam } from "@/lib/topics";
import { cachedSearch } from "@/lib/trainers";
import { articles } from "@/lib/articles";
import { RaceSection } from "@/components/RaceList";
import { upcomingRaces } from "@/lib/races";
import { ONLINE_PAGES } from "@/lib/online";
import { NearMeTown } from "@/components/NearMeTown";
import { toolLinks } from "@/lib/tool-links";
import { Faqs, type Faq } from "@/components/Faqs";
import { ONLINE_MIN, onlineCounts } from "@/lib/online";
import { SITE_NAME } from "@/lib/site";

/**
 * Search Console, 13-19 Dec 2026: "pilates near me" is the site's best clicking search (position 21), and people search
 * for Pilates "classes", not "instructors". These two pages get titles in those words; the rest keep the default.
 */
const TITLES: Record<string, (n: number) => string> = {
  pilates: (n) => `Pilates classes near me (${titleYear()}): ${n.toLocaleString("en-GB")} instructors by town`,
  "reformer-pilates": (n) => `Reformer Pilates near me (${titleYear()}): ${n.toLocaleString("en-GB")} studios by town`,
};

type Props = { params: Promise<{ topic: string }>; searchParams: Promise<RawParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const topic = topicBySlug((await params).topic);
  if (!topic) return {};
  const [sp, uk] = await Promise.all([searchParams, ukCounts()]);
  // A UK page with fewer than three trainers would be thin, so it stays out of Google until the specialism fills up.
  const thin = (uk.topics[topic.slug] ?? 0) < MIN_TRAINERS;
  return {
    title: seoTitle(TITLES[topic.slug]?.(uk.topics[topic.slug] ?? 0) ?? `${topic.people} near me (${titleYear()}): ${(uk.topics[topic.slug] ?? 0).toLocaleString("en-GB")} by town`),
    description: TOPIC_INTROS[topic.slug]?.split(". ").slice(0, 2).join(". ").replace(/\.?$/, ".") ?? `Find independent ${lowerFirst(topic.people)} near you. Browse by town, compare specialisms, then contact trainers directly.`,
    alternates: { canonical: `/specialisms/${topic.slug}` },
    robots: Object.keys(sp).length || thin ? { index: false, follow: true } : undefined,
  };
}

export default async function SpecialismPage({ params, searchParams }: Props) {
  const topic = topicBySlug((await params).topic);
  if (!topic) notFound();
  const sp = await searchParams;
  const [key, value] = topicParam(topic);
  const forced: RawParams = { ...sp, [key]: value };
  const f = parseFilters(forced);
  const [{ trainers, total }, stats] = await Promise.all([cachedSearch(f), allTownStats()]);
  const towns = CITIES.map((c) => ({ c, n: stats[c.slug]?.topics[topic.slug] ?? 0 }))
    .filter((x) => x.n >= MIN_TRAINERS)
    .sort((a, b) => a.c.name.localeCompare(b.c.name));

  // Quick answers from our own listings (Dec 2026: UK specialism pages sat at position 52 with no Q&As).
  const online = ONLINE_PAGES[topic.slug] ? ((await onlineCounts())[topic.slug] ?? 0) : 0;
  const top = [...towns].sort((a, b) => b.n - a.n).slice(0, 5);
  const word = topicLower(topic.name);
  const faqs: Faq[] = Object.keys(sp).length
    ? []
    : [
        { q: `How many ${lowerFirst(topic.people)} are there in the UK?`, a: `${total.toLocaleString("en-GB")} independent trainers listed on ${SITE_NAME} give ${word} as a specialism${towns.length ? `, and ${towns.length} towns have three or more of them` : ""}.` },
        ...(top.length >= 3 ? [{ q: `Where are the most ${lowerFirst(topic.people)}?`, a: `Going by our listings, within 10 miles of each town: ${top.map((x) => `${x.c.name} (${x.n})`).join(", ")}.` }] : []),
        ...(online >= ONLINE_MIN ? [{ q: `Can I find ${lowerFirst(topic.people)} who coach online?`, a: `Yes. ${online} of them on ${SITE_NAME} also coach online, so where you live doesn't limit your choice.` }] : []),
        { q: `How do I choose one?`, a: `Look for ${topic.slug === "pilates" || topic.slug === "reformer-pilates" ? "a Level 3 qualification in teaching mat Pilates, plus reformer training if you want reformer classes," : topic.slug === "yoga" ? "a recognised yoga teaching qualification" : "a recognised qualification (for personal trainers, usually a Level 3 Diploma in Personal Training)"} and insurance, then have a short chat first. Ask how they would work with your goal, any injuries and your week.` },
      ];

  return (
    <>
      <SearchLayout
        crumbs={[{ name: "Specialisms", href: "/specialisms" }, { name: topic.name, href: `/specialisms/${topic.slug}` }]}
        title={`${topic.people} across the UK`}
        subtitle={`${total} independent trainers list ${topicLower(topic.name)} as a specialism.`}
        intro={TOPIC_INTROS[topic.slug] && <p>{TOPIC_INTROS[topic.slug]}</p>}
        aboutTitle={`About ${!/[A-Z]/.test(topic.name.slice(1)) && topic.name !== "Pilates" ? topic.name.toLowerCase() : topic.name}`}
        filters={f}
        action="/trainers"
        trainers={trainers}
        total={total}
        params={forced}
        footer={
          <>
          <Faqs title={`${topic.people}: quick answers`} faqs={faqs} />
          {towns.length > 0 && (
            <section className="border-t border-line">
              <div className="mx-auto max-w-7xl px-4 py-10">
                <h2 className="display text-2xl">{topic.people} near me</h2>
                <p className="mt-2 max-w-2xl text-muted">Jump to the nearest town with {lowerFirst(topic.people)}. Your location stays on your device.</p>
                <p className="mt-4">
                  <NearMeTown towns={towns.map(({ c }) => ({ slug: c.slug, name: c.name, lat: c.lat, lng: c.lng }))} path={`/${topic.slug}`} />
                </p>
              </div>
            </section>
          )}
          {topic.slug === "running" && (
            <RaceSection
              eyebrow="Something to train for"
              title="UK races coming up"
              intro={
                <p>
                  Marathons, half marathons and 10Ks across the UK, soonest first, each with its own countdown and the date to start training. These are the next 20: <Link href="/races" className="underline decoration-line underline-offset-2 hover:text-accent">see all {upcomingRaces().length} UK races</Link>.
                  A coach can plan your weeks back from race day. For a free 5k every Saturday, every town page lists its nearest parkruns.
                  Training for your first 13.1? Our <Link href="/shop/first-half-marathon-plan" className="underline decoration-line underline-offset-2 hover:text-accent">12-week beginner half marathon plan</Link> is a printable PDF.
                </p>
              }
              races={upcomingRaces().slice(0, 20)}
            />
          )}
          <LinkSections>
            <LinkList
              title={`${topic.name} by town`}
              items={towns.map((x) => ({ href: `/locations/${x.c.slug}/${topic.slug}`, label: x.c.name, count: x.n }))}
            />
            {ONLINE_PAGES[topic.slug] && (
              <LinkList title="Prefer to train at home?" items={[{ href: `/online/${topic.slug}`, label: ONLINE_PAGES[topic.slug].people }]} />
            )}
            {["pilates", "reformer-pilates"].includes(topic.slug) && (
              <LinkList title="Where Pilates is biggest" items={[{ href: "/data/pilates-hotspots", label: "The UK’s Pilates hotspots" }]} />
            )}
            {HYROX_TOPICS.has(topic.slug) && hyroxEvents().length > 0 && (
              <LinkList title="Training for a race?" items={[{ href: "/hyrox", label: "HYROX UK: dates, stations and coaches" }]} />
            )}
            <LinkList
              title="Before you book"
              items={articles().filter((g) => g.related.some((r) => r.href === `/specialisms/${topic.slug}`) || g.slug.startsWith("how-to-check") || g.slug.startsWith("questions"))
                .map((g) => ({ href: `/articles/${g.slug}`, label: g.headline }))}
            />
            {!["pilates", "reformer-pilates", "yoga", "pre-post-natal", "female-personal-trainers", "home-visits"].includes(topic.slug) && (
              <LinkList title="Free tools" items={toolLinks(topic.slug)} />
            )}
            <LinkList
              title="Other specialisms"
              items={TOPICS.filter((t) => t.slug !== topic.slug).map((t) => ({ href: `/specialisms/${t.slug}`, label: t.people }))}
            />
          </LinkSections>
          </>
        }
      />
      <JsonLd data={itemList(trainers.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />
    </>
  );
}
