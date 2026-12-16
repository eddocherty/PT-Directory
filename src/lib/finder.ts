import { CITIES } from "./taxonomy";
import { allTownStats, townIndexable, townTopicIndexable } from "./stats";
import { topicBySlug } from "./topics";
import type { FinderTown } from "@/components/TrainerFinder";

/** Towns for the calculators' "find a trainer near you" box: the town's page for the topic where it has one,
 *  otherwise the town page. Only indexable pages, so every link lands on a real, full list. */
export async function finderTowns(topic: string): Promise<FinderTown[]> {
  const stats = await allTownStats();
  const t = topicBySlug(topic);
  return CITIES.filter((c) => townIndexable(stats[c.slug])).map((c) => {
    const s = stats[c.slug];
    const own = t && townTopicIndexable(s, topic);
    return {
      name: c.name,
      lat: c.lat,
      lng: c.lng,
      href: own ? `/locations/${c.slug}/${topic}` : `/locations/${c.slug}`,
      count: own ? (s.topics[topic] ?? 0) : s.total,
      label: own ? `${t.people} in ${c.name}` : `Personal trainers in ${c.name}`,
    };
  });
}
