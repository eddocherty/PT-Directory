import { CITIES } from "@/lib/taxonomy";
import { allTownStats, liveSpecialisms } from "@/lib/stats";
import { topicLower } from "@/lib/topics";
import { CARD_SIZE, townCard } from "@/lib/town-card";

export const revalidate = 21600;
export const size = CARD_SIZE;
export const contentType = "image/png";
export const alt = "Personal trainers in this town, with the number listed on LocalPT";

export default async function TownOgImage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = CITIES.find((c) => c.slug === slug) ?? CITIES[0];
  const s = (await allTownStats())[city.slug];
  const top = s ? liveSpecialisms(s).slice(0, 3).map((x) => topicLower(x.topic.name)) : [];
  return townCard({
    eyebrow: "Personal trainers in",
    place: city.name,
    count: s?.total ?? 0,
    noun: (s?.total ?? 0) === 1 ? "local trainer" : "local trainers",
    sub: top.length ? `Popular here: ${top.join(", ")}` : undefined,
    lat: city.lat,
    lng: city.lng,
  });
}
