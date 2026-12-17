import { LinkList } from "./LinkList";
import { allTownStats, townIndexable } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";

/**
 * Plain links to the biggest town pages, with their counts. Placed on articles, race pages and tools, which rank
 * better than the town pages do, so some of that standing passes to the pages people search "near me" for.
 */
export async function TownLinks({ title = "Personal trainers near you", n = 12, className = "" }: { title?: string; n?: number; className?: string }) {
  const stats = await allTownStats().catch(() => ({}) as Awaited<ReturnType<typeof allTownStats>>);
  const towns = CITIES.filter((c) => c.popular && townIndexable(stats[c.slug]))
    .sort((a, b) => (stats[b.slug]?.total ?? 0) - (stats[a.slug]?.total ?? 0))
    .slice(0, n);
  return (
    <LinkList
      className={className}
      title={title}
      items={[
        ...towns.map((c) => ({ href: `/locations/${c.slug}`, label: `Personal trainers in ${c.name}`, count: stats[c.slug]?.total })),
        { href: "/locations", label: "Every town and county" },
      ]}
    />
  );
}
