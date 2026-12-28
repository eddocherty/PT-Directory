import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/products";
import { MIN_PARKRUNS, parkrunCounties } from "@/lib/parkrun-counties";
import { liveRaceHubs, recentRaces, townRacesIndexable, upcomingRaces } from "@/lib/races";
import { hyroxTowns } from "@/lib/hyrox-towns";
import { studioTowns } from "@/lib/studios";
import { januaryIndexable } from "@/lib/january";
import { abs } from "@/lib/site";
import { AREAS } from "@/lib/areas";
import { publishedArticles } from "@/lib/articles";
import { COUNTIES, allAreaStats, allTownStats, ukCounts, areaIndexable, areaKey, liveTopics, townIndexable, townTopicIndexable } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { townUpdated } from "@/lib/train-spots";
import { MIN_TRAINERS, TOPICS } from "@/lib/topics";
import { publishedTrainerSlugs } from "@/lib/trainers";
import { chartsFor } from "@/lib/charts";
import { FITNESS_DATA_PATH } from "@/lib/fitness-census";
import { ONLINE_MIN, onlineCounts, onlineTopics } from "@/lib/online";

export const revalidate = 21600;

/** See the note on sitemap(): only the fullest profiles, by bio length. 0 would list every indexable profile. */
const TRAINER_MIN_BIO = 150;

/**
 * Every page worth indexing. Towns with no trainers and specialism pages under three trainers are left out.
 *
 * Trainer profiles are left out too, on purpose (Dec 2026). Google crawls a young site slowly, and with 6,600 profiles
 * in here it spent its visits on them while the town pages that people actually search for waited. The profiles stay
 * live, indexable and linked from every town page, so Google still finds them by following links. Put them back
 * (the `trainers` lines below) once most town and specialism pages are indexed.
 *
 * 18 Dec 2026: the ~740 profiles with the longest bios (200+ characters) are back in. Every profile now also carries
 * its own "Training near" facts, and these are the ones with the most of their own words, so they're the likeliest
 * to be indexed. Lower TRAINER_MIN_BIO to add more once Google takes them.
 *
 * 20 Dec 2026: the 3,070 PureGym listings all share one template bio, and 254 of them passed the 200-character bar,
 * so near-identical pages were taking sitemap places meant for trainers with their own words. They stay live,
 * indexable and linked from town pages; they're just not pushed at Google.
 *
 * 21 Dec 2026: Google had 1,800 pages indexed (up from 102 on 18 Dec) and the 505 profiles it showed averaged
 * position 40, so the bar drops to 150 characters: about 2,180 profiles instead of 740.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stats, areaStats, uk, online, hyrox, studios] = await Promise.all([allTownStats(), allAreaStats(), ukCounts(), onlineCounts(), hyroxTowns(), studioTowns()]);
  const parkrunAreas = (await parkrunCounties()).filter((c) => c.events.length >= MIN_PARKRUNS);
  const trainers: Awaited<ReturnType<typeof publishedTrainerSlugs>> = await publishedTrainerSlugs(TRAINER_MIN_BIO, { skipTemplated: true }).catch(() => []);
  const page = (path: string, priority: number, lastModified?: string | null, images?: string[]): MetadataRoute.Sitemap[number] => ({
    url: abs(path),
    priority,
    ...(lastModified ? { lastModified } : {}),
    // Image sitemap entries, so Google Images finds our photos and charts under their own file names.
    ...(images?.length ? { images: images.map((i) => abs(i)) } : {}),
  });
  const charts = (p: string) => chartsFor(p).map((c) => `/charts/${c.file}`);

  return [
    page("/", 1),
    page("/trainers", 0.8),
    page("/online", 0.8),
    ...onlineTopics().filter((t) => (online[t.slug] ?? 0) >= ONLINE_MIN).map((t) => page(`/online/${t.slug}`, 0.7)),
    page("/locations", 0.8),
    page("/specialisms", 0.7),
    ...TOPICS.filter((t) => (uk.topics[t.slug] ?? 0) >= MIN_TRAINERS).map((t) => page(`/specialisms/${t.slug}`, 0.7)),
    ...COUNTIES.filter((c) => c.towns.some((t) => townIndexable(stats[t.slug]))).map((c) => page(`/counties/${c.slug}`, 0.6)),
    ...CITIES.filter((c) => townIndexable(stats[c.slug])).flatMap((c) => [
      page(`/locations/${c.slug}`, 0.9, townUpdated(c.slug)),
      ...liveTopics(stats[c.slug])
        .filter((x) => townTopicIndexable(stats[c.slug], x.topic.slug))
        .map((x) => page(`/locations/${c.slug}/${x.topic.slug}`, 0.7)),
      ...(januaryIndexable(stats[c.slug]) ? [page(`/locations/${c.slug}/january-fitness`, 0.7)] : []),
    ]),
    ...AREAS.filter((a) => areaIndexable(areaStats[areaKey(a)])).map((a) => page(`/locations/${a.city}/${a.slug}`, 0.7)),
    ...trainers.map((t) => page(`/trainers/${t.slug}`, 0.5, t.updated_at)),
    page("/articles", 0.6),
    ...publishedArticles().map((g) => page(`/articles/${g.slug}`, 0.6, g.updated, [`/articles/${g.slug}.jpg`])),
    page("/match", 0.6),
    page("/tools", 0.5),
    page(FITNESS_DATA_PATH, 0.6, null, charts(FITNESS_DATA_PATH)),
    page("/data/pilates-hotspots", 0.6),
    page("/fitness-map", 0.7, null, charts("/fitness-map")),
    page("/tools/sessions-per-week", 0.5),
    page("/tools/half-marathon-countdown", 0.5),
    page("/tools/running-pace-calculator", 0.6),
    page("/tools/protein-calculator", 0.6),
    page("/tools/calorie-calculator", 0.7),
    page("/tools/bmi-calculator", 0.7),
    page("/tools/one-rep-max-calculator", 0.7),
    page("/tools/macro-calculator", 0.7),
    page("/tools/body-fat-calculator", 0.7),
    page("/tools/heart-rate-zone-calculator", 0.7),
    page("/races", 0.7, null, ["/photos/race-crowd.jpg"]),
    page("/hyrox", 0.7, null, ["/photos/hyrox-sled-push.jpg"]),
    ...hyrox.map((t) => page(`/locations/${t.city.slug}/hyrox`, 0.7)),
    page("/personal-training-studios", 0.8),
    ...studios.map((t) => page(`/locations/${t.city.slug}/personal-training-studios`, 0.7)),
    page("/christmas-parkruns", 0.7, null, ["/photos/parkrun-finish-sign.jpg"]),
    page("/new-years-day-parkruns", 0.7, null, ["/photos/winter-woodland-runners.jpg"]),
    page("/new-years-day-races", 0.7, null, ["/photos/race-crowd.jpg"]),
    page("/boxing-day-races", 0.7, null, ["/articles/christmas-gifts-for-people-who-train.jpg"]),
    page("/january-fitness", 0.7, null, ["/articles/starting-with-a-personal-trainer-in-january.jpg"]),
    ...liveRaceHubs().map((h) => page(`/races/${h.slug}`, 0.6)),
    ...upcomingRaces().filter((r) => r.date).map((r) => page(`/races/${r.slug}`, 0.6)),
    ...CITIES.filter((c) => townRacesIndexable(c)).map((c) => page(`/locations/${c.slug}/races`, 0.7)),
    page("/races/this-weekend", 0.7),
    page("/parkruns", 0.7, null, ["/photos/parkrun-finish-sign.jpg"]),
    ...parkrunAreas.map((c) => page(`/parkruns/${c.county.slug}`, 0.6)),
    ...recentRaces().map((r) => page(`/races/${r.slug}`, 0.5)),
    page("/races/add", 0.4),
    page("/shop", 0.6),
    page("/register", 0.7),
    page("/for-trainers", 0.7),
    page("/tools/personal-trainer-rate-calculator", 0.7),
    page("/tools/local-trainer-market", 0.7),
    page("/about", 0.4),
    page("/how-we-list", 0.4),
    ...PRODUCTS.map((p) => page(`/shop/${p.slug}`, 0.5, null, [`/shop/${p.slug}-cover.jpg`])),
    page("/privacy", 0.1),
    page("/shop/terms", 0.1),
    page("/profile-terms", 0.1),
  ];
}
