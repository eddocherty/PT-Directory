import { areaBy } from "@/lib/areas";
import { CITIES } from "@/lib/taxonomy";
import { allAreaStats, allTownStats, areaKey } from "@/lib/stats";
import { topicBySlug } from "@/lib/topics";
import { CARD_SIZE, townCard } from "@/lib/town-card";

export const revalidate = 21600;
export const size = CARD_SIZE;
export const contentType = "image/png";
export const alt = "Trainers in this town for this kind of training, with the number listed on LocalPT";

/** Share card for a town's specialism page, or for a neighbourhood page (they share this route). */
export default async function TownTopicOgImage({ params }: { params: Promise<{ city: string; topic: string }> }) {
  const { city: citySlug, topic: slug } = await params;
  const city = CITIES.find((c) => c.slug === citySlug) ?? CITIES[0];
  const area = areaBy(city.slug, slug);
  if (area) {
    const n = (await allAreaStats())[areaKey(area)]?.total ?? 0;
    return townCard({ eyebrow: `Personal trainers in ${city.name}`, place: area.name, count: n, noun: n === 1 ? "trainer nearby" : "trainers nearby", lat: area.lat, lng: area.lng });
  }
  const topic = topicBySlug(slug);
  const n = topic ? ((await allTownStats())[city.slug]?.topics[topic.slug] ?? 0) : 0;
  return townCard({
    eyebrow: topic ? `${topic.people} in` : "Personal trainers in",
    place: city.name,
    count: n,
    noun: "listed near you",
    sub: "Free to browse. No sign-up. Contact them direct.",
    lat: city.lat,
    lng: city.lng,
  });
}
