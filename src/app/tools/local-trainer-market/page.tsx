import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage } from "@/components/ToolPage";
import { MarketTool, type MarketTopic, type MarketTown } from "@/components/TrainerTools";
import { CENSUS_AREAS, EW_PER10K, plainName, townFor } from "@/lib/fitness-census";
import { allTownStats, townIndexable, ukCounts } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { TOPICS, TOWN_RADIUS } from "@/lib/topics";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: { absolute: "How many personal trainers are in my area? UK town checker" },
  description: `Pick your town to see how many independent personal trainers are listed within ${TOWN_RADIUS} miles, what they specialise in, and which specialisms are thin on the ground.`,
  alternates: { canonical: "/tools/local-trainer-market" },
};

/** Too broad to be a choice a trainer makes about their business, or (female trainers) not a specialism at all. */
const SKIP = new Set(["general-fitness", "functional", "flexibility", "mobility", "confidence", "home-visits", "female-personal-trainers"]);

const FAQS = [
  { q: "Where do the numbers come from?", a: `From the trainers listed on LocalPT within ${TOWN_RADIUS} miles of each town centre, plus any further out whose nearest town it is, refreshed every six hours. They’re independent trainers, instructors and small studios, plus personal trainers with a public gym profile.` },
  { q: "Is this every trainer in my area?", a: "No. Nobody has a full list. Trainers who only use social media, or who have no public web page, aren’t counted, so treat the numbers as a guide to the mix rather than an exact headcount." },
  { q: "What does “thin on the ground” mean?", a: "We take the share of UK trainers who list a specialism and apply it to your area. If far fewer list it near you than that would suggest, it shows up here. It doesn’t tell you whether people want it, only that few trainers say they offer it." },
  { q: "Why do towns close together have similar numbers?", a: `Because a ${TOWN_RADIUS}-mile circle around one takes in part of the other. Clients travel, so trainers in the next town are still your neighbours.` },
];

export default async function Page() {
  const [stats, uk] = await Promise.all([allTownStats(), ukCounts()]);
  const shown = TOPICS.filter((t) => !SKIP.has(t.slug));
  const topics: MarketTopic[] = shown.map((t) => ({ slug: t.slug, name: t.name, uk: uk.total ? (uk.topics[t.slug] ?? 0) / uk.total : 0 }));
  const census = new Map(CENSUS_AREAS.flatMap((a) => {
    const c = townFor(a);
    return c ? [[c.slug, { area: plainName(a.name), per10k: a.per10k }] as const] : [];
  }));
  const towns: MarketTown[] = CITIES.filter((c) => townIndexable(stats[c.slug]))
    .map((c) => {
      const s = stats[c.slug];
      // Counts cover the town's radius plus any further-out trainers it adopts, so the headline uses the same list.
      return { slug: c.slug, name: c.name, near: s.total, online: s.online, home: s.homeVisits, counts: shown.map((t) => s.topics[t.slug] ?? 0), census: census.get(c.slug) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <ToolPage
      path="/tools/local-trainer-market"
      crumb="Trainers in your area"
      title="How many personal trainers work near you?"
      intro="Setting up, moving, or picking a specialism? See how many trainers are listed around your town, what they do, and what hardly anyone offers."
      tool={<MarketTool towns={towns} topics={topics} radius={TOWN_RADIUS} censusAverage={EW_PER10K} />}
      faqs={FAQS}
      note="Census 2021 figures: Office for National Statistics, sports and fitness occupations by council area, England and Wales only."
      forTrainers
    >
      <p className="mt-6 max-w-3xl text-sm text-muted">
        See the whole country on our <Link href="/fitness-map" className="underline hover:text-ink">UK fitness map</Link> or in the <Link href="/data/fitness-workers" className="underline hover:text-ink">census ranking by council area</Link>.
      </p>
    </ToolPage>
  );
}
