import { unstable_cache } from "next/cache";
import { shared } from "./shared";
import { CITIES, FITNESS_GOALS, type City } from "./taxonomy";
import { FEMALE, TOPICS, MIN_TRAINERS, TOWN_RADIUS, topicLower, type Topic } from "./topics";
import { searchTrainers, trainerPoints, type TrainerSummary } from "./trainers";
import { milesBetween } from "./geocode";
import { AREAS, AREA_RADIUS, type Area } from "./areas";

/** Real numbers for one town, used for page copy, links and deciding which pages exist. */
export type TownStats = {
  slug: string;
  /** Everyone the town page lists: trainers within the town radius plus `extras`. */
  total: number;
  /** Trainers within the town radius. */
  near: number;
  /** Trainers further out than the town radius whose nearest town is this one, nearest first. Listed on the page
   *  under their own heading, so every trainer appears on at least one town page. */
  extras: TrainerSummary[];
  /** Trainers whose nearest covered town is this one. Towns close together share most of their
   *  radius, so this decides which pages Google sees: a town without its own trainers would only repeat a neighbour. */
  own: number;
  /** Own trainers per specialism slug. */
  ownTopics: Record<string, number>;
  online: number;
  homeVisits: number;
  /** Trainers per specialism slug within the town radius. */
  topics: Record<string, number>;
  /** Own trainers per postcode district ("LS6"), so the page can say where in town they are based. */
  districts: Record<string, number>;
  /** Trainers per sport they coach for, within the town radius. */
  sports: Record<string, number>;
  /** Villages and suburbs the listed trainers give as their base, other than towns we cover ("Beeston": 3). */
  places: Record<string, number>;
};

const DAY = 60 * 60 * 24;

type Near = { id: string; distance: number; tags: string[]; online: boolean; home: boolean; district: string | null; sports: string[] };

const toNear = (t: TrainerSummary, fallback: number): Near => ({
  id: t.id,
  distance: t.distance_miles ?? fallback,
  tags: tagsOf(t),
  online: t.online,
  home: t.home_visits,
  district: t.postcode_district?.trim().toUpperCase() || null,
  sports: t.sports ?? [],
});

/** Every placed trainer's nearest town we cover, and how far it is, whatever the distance. */
async function trainerHomes(): Promise<Record<string, { town: string; d: number }>> {
  const home: Record<string, { town: string; d: number }> = {};
  for (const p of await trainerPoints()) {
    let best: { town: string; d: number } | undefined;
    for (const c of CITIES) {
      const d = milesBetween(p, c);
      if (!best || d < best.d) best = { town: c.slug, d };
    }
    if (best) home[p.id] = best;
  }
  return home;
}

/** Pseudo-specialism for trainers who come to you, so home-visit pages share the specialism page logic. */
export const HOME_VISITS = "home-visits";

/** Everything a trainer counts towards on town pages: their specialisms, home visits, and the female trainer pages. */
function tagsOf(t: TrainerSummary): string[] {
  return [...t.styles, ...t.goals, ...(t.home_visits ? [HOME_VISITS] : []), ...(t.gender === "female" ? [FEMALE] : [])];
}

const empty = (slug: string): TownStats => ({ slug, total: 0, near: 0, extras: [], own: 0, ownTopics: {}, online: 0, homeVisits: 0, topics: {}, districts: {}, sports: {}, places: {} });

function tally(values: (string | null)[]) {
  const out: Record<string, number> = {};
  for (const v of values) if (v) out[v] = (out[v] ?? 0) + 1;
  return out;
}

function count(list: Near[]) {
  const topics: Record<string, number> = {};
  for (const t of list) for (const s of t.tags) topics[s] = (topics[s] ?? 0) + 1;
  return topics;
}

const COVERED = new Set(CITIES.flatMap((c) => [c.name.toLowerCase(), c.slug, c.name.toLowerCase().replace(/ \(.*\)$/, "")]));

/** A trainer's own village or suburb, tidied, or null when it is a town we already cover (that has its own page). */
function placeName(city: string | null): string | null {
  const v = city?.trim().replace(/\s+/g, " ");
  if (!v || v.length < 3 || v.length > 40 || /\d/.test(v)) return null;
  const low = v.toLowerCase();
  if (COVERED.has(low) || COVERED.has(low.replace(/[^a-z0-9]+/g, "-"))) return null;
  return v === low || v === v.toUpperCase() ? low.replace(/\b[a-z]/g, (m) => m.toUpperCase()) : v;
}

/** Stats for every town. Cached for six hours so the sitemap and hub pages don't hit the database each time. */
export const allTownStats = shared(unstable_cache(
  async (): Promise<Record<string, TownStats>> => {
    // Each trainer belongs to the one town they are nearest to, however far away it is.
    const home = await trainerHomes().catch((e) => {
      console.error("trainer homes", e);
      return {} as Record<string, { town: string; d: number }>;
    });
    const reach: Record<string, number> = {};
    for (const h of Object.values(home)) reach[h.town] = Math.max(reach[h.town] ?? 0, h.d);
    const found: Record<string, TrainerSummary[]> = {};
    for (let i = 0; i < CITIES.length; i += 12) {
      const batch = CITIES.slice(i, i + 12);
      await Promise.all(
        batch.map(async (c) => {
          // Far enough to reach this town's furthest trainer of its own.
          const radius = Math.max(TOWN_RADIUS, Math.ceil((reach[c.slug] ?? 0) + 1));
          found[c.slug] = await searchTrainers({ lat: c.lat, lng: c.lng, radius }, 2000)
            .then((r) => r.trainers)
            .catch((e) => {
              console.error("town stats", c.slug, e);
              return [] as TrainerSummary[];
            });
        }),
      );
    }
    // If the locations could not be read, fall back to the nearest town among the searches.
    for (const [town, list] of Object.entries(found))
      for (const t of list) {
        const d = t.distance_miles ?? TOWN_RADIUS;
        if (!(t.id in home) || (!reach[home[t.id].town] && d < home[t.id].d)) home[t.id] = { town, d };
      }
    const out: Record<string, TownStats> = {};
    for (const c of CITIES) {
      const all = found[c.slug] ?? [];
      const inside = all.filter((t) => (t.distance_miles ?? 0) <= TOWN_RADIUS);
      const extras = all.filter((t) => (t.distance_miles ?? 0) > TOWN_RADIUS && home[t.id]?.town === c.slug);
      const list = [...inside, ...extras].map((t) => toNear(t, TOWN_RADIUS));
      const own = list.filter((t) => home[t.id]?.town === c.slug);
      out[c.slug] = list.length
        ? {
            slug: c.slug,
            total: list.length,
            near: inside.length,
            extras,
            own: own.length,
            ownTopics: count(own),
            online: list.filter((t) => t.online).length,
            homeVisits: list.filter((t) => t.home).length,
            topics: count(list),
            districts: tally(own.map((t) => t.district)),
            sports: tally(list.flatMap((t) => t.sports)),
            places: tally([...inside, ...extras].map((t) => placeName(t.city))),
          }
        : empty(c.slug);
    }
    return out;
  },
  // The town count and radius are in the key so a deploy that changes either gets fresh stats straight away.
  ["all-town-stats-v6", String(CITIES.length), String(TOWN_RADIUS)],
  { revalidate: DAY / 4 },
));

export async function townStats(slug: string): Promise<TownStats> {
  return (await allTownStats())[slug] ?? empty(slug);
}

/** Specialisms in a town with enough trainers for their own page, biggest first. */
export function liveTopics(s: TownStats): { topic: Topic; count: number }[] {
  return TOPICS.map((topic) => ({ topic, count: s.topics[topic.slug] ?? 0 }))
    .filter((x) => x.count >= MIN_TRAINERS)
    .sort((a, b) => b.count - a.count || a.topic.name.localeCompare(b.topic.name));
}

/** The same, without the female trainer pages, for copy that talks about specialisms ("most common specialisms are..."). */
export const liveSpecialisms = (s: TownStats) => liveTopics(s).filter((x) => x.topic.kind !== "gender");

/** A town page goes in the sitemap and is indexed only with enough trainers of its own. */
export const townIndexable = (s: TownStats | undefined) => (s?.own ?? 0) >= MIN_TRAINERS;

/** The same rule for a town's specialism page. */
/**
 * Specialisms that almost nobody searches for town by town ("functional training coaches in Leeds"), and whose town pages
 * mostly repeat the town page itself. They stay live for visitors but are kept out of Google's index and the sitemap, so a
 * young site's crawl goes to pages people actually search for. The UK-wide /specialisms pages for them stay indexed.
 */
export const LOW_DEMAND_TOWN_TOPICS = new Set(["general-fitness", "functional", "flexibility", "mobility"]);

/**
 * A goal page ("personal trainers for muscle gain in Lincoln") that lists most of the town's trainers is the town page
 * again under another name. Search Console (21 Dec 2026) had town goal pages like Lincoln muscle gain, Exeter healthy
 * ageing and Hastings beginners as "crawled, not indexed", so goal pages that would repeat 70% or more of the town page
 * stay out of the index. Training styles (Pilates, running, boxing...) are distinct enough to keep their pages.
 */
export const GOAL_REPEAT_SHARE = 0.7;
const GOALS = new Set(FITNESS_GOALS.map((g) => g.slug));

export const townTopicIndexable = (s: TownStats | undefined, topic: string) =>
  !LOW_DEMAND_TOWN_TOPICS.has(topic) &&
  (s?.ownTopics[topic] ?? 0) >= MIN_TRAINERS &&
  !(GOALS.has(topic) && (s?.near ?? 0) > 0 && (s?.topics[topic] ?? 0) / s!.near >= GOAL_REPEAT_SHARE);

/** Other towns closest to this one that have trainers listed. */
export function nearbyTowns(city: City, stats: Record<string, TownStats>, n = 6, topic?: string): City[] {
  return CITIES.filter((c) => c.slug !== city.slug)
    .filter((c) => (topic ? (stats[c.slug]?.topics[topic] ?? 0) >= MIN_TRAINERS : (stats[c.slug]?.total ?? 0) > 0))
    .map((c) => ({ c, d: milesBetween(city, c) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.c);
}

export const countySlug = (county: string) =>
  county.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const COUNTIES = [...new Set(CITIES.map((c) => c.county))]
  .sort()
  .map((name) => ({ name, slug: countySlug(name), towns: CITIES.filter((c) => c.county === name), nation: CITIES.find((c) => c.county === name)!.nation }));

export const countyBySlug = (slug: string) => COUNTIES.find((c) => c.slug === slug);

/** The town a trainer's listing belongs to, matched on the town name they gave. */
export function townFor(city: string | null | undefined): City | undefined {
  if (!city) return undefined;
  const q = city.trim().toLowerCase();
  return CITIES.find((c) => c.name.toLowerCase() === q || c.slug === q || c.name.toLowerCase().startsWith(`${q} (`));
}

/** The covered town closest to a point, and how far its centre is. Used when a trainer's own town name isn't one we cover. */
export function nearestTown(point: { lat: number; lng: number }): { city: City; miles: number } {
  let best = { city: CITIES[0], miles: Infinity };
  for (const c of CITIES) {
    const d = milesBetween(point, c);
    if (d < best.miles) best = { city: c, miles: d };
  }
  return best;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** One or two plain sentences about a town, built only from what is listed. */
export function describeTown(name: string, s: TownStats): string {
  if (!s.total) return `We don’t list any independent trainers within ${TOWN_RADIUS} miles of ${name} yet. Online coaches can work with you from anywhere in the UK.`;
  const top = liveSpecialisms(s).slice(0, 3).map((x) => `${topicLower(x.topic.name)} (${x.count})`);
  const parts = s.near
    ? [`${plural(s.near, "independent personal trainer (PT) is", "independent personal trainers (PTs) are")} listed within ${TOWN_RADIUS} miles of ${name}${s.own && s.own < s.near ? `, ${s.own} of them closer to ${name} than to any other town we cover` : ""}.`]
    : [];
  if (s.extras.length) parts.push(`${plural(s.extras.length, s.near ? "more trainer is" : "independent trainer is", s.near ? "more trainers are" : "independent trainers are")} based further out, with ${name} as the nearest town we cover.`);
  if (top.length) parts.push(`The most common specialisms are ${top.length > 1 ? `${top.slice(0, -1).join(", ")} and ${top.at(-1)}` : top[0]}.`);
  if (s.online) parts.push(`${s.online} also ${s.online === 1 ? "coaches" : "coach"} online.`);
  return parts.join(" ");
}

/** UK-wide trainer counts: overall, online, and per specialism. Cached for six hours. */
export const ukCounts = shared(unstable_cache(
  async (): Promise<{ total: number; online: number; topics: Record<string, number> }> => {
    const count = (f: Parameters<typeof searchTrainers>[0]) => searchTrainers(f, 1).then((r) => r.total).catch(() => 0);
    const [total, online, ...each] = await Promise.all([
      count({}),
      count({ online: true }),
      ...TOPICS.map((t) => count(t.kind === "style" ? { styles: [t.slug] } : t.kind === "goal" ? { goals: [t.slug] } : t.kind === "gender" ? { gender: "female" } : { homeVisits: true })),
    ]);
    return { total, online, topics: Object.fromEntries(TOPICS.map((t, i) => [t.slug, each[i]])) };
  },
  ["uk-counts-v4"],
  { revalidate: DAY / 4 },
));

export type AreaStats = { total: number; own: number; online: number; topics: Record<string, number> };

/** Trainer counts for every city neighbourhood. Like towns, each trainer belongs to their nearest area, and only
 *  areas with enough trainers of their own are indexed, so Clapham and Battersea don't compete with the same list. */
export const allAreaStats = shared(unstable_cache(
  async (): Promise<Record<string, AreaStats>> => {
    const near: Near[][] = [];
    for (let i = 0; i < AREAS.length; i += 8) {
      near.push(...(await Promise.all(AREAS.slice(i, i + 8).map((a) =>
        searchTrainers({ lat: a.lat, lng: a.lng, radius: AREA_RADIUS }, 2000)
          .then((r) => r.trainers.map((t) => ({ id: t.id, distance: t.distance_miles ?? AREA_RADIUS, tags: tagsOf(t), online: t.online, home: t.home_visits, district: null, sports: [] })))
          .catch((e) => {
            console.error("area stats", a.slug, e);
            return [] as Near[];
          }),
      ))));
    }
    const home: Record<string, { key: string; d: number }> = {};
    AREAS.forEach((a, i) => {
      for (const t of near[i]) if (!home[t.id] || t.distance < home[t.id].d) home[t.id] = { key: areaKey(a), d: t.distance };
    });
    const out: Record<string, AreaStats> = {};
    AREAS.forEach((a, i) => {
      const list = near[i];
      out[areaKey(a)] = {
        total: list.length,
        own: list.filter((t) => home[t.id]?.key === areaKey(a)).length,
        online: list.filter((t) => t.online).length,
        topics: count(list),
      };
    });
    return out;
  },
  ["all-area-stats-v4"],
  { revalidate: DAY / 4 },
));

export const areaKey = (a: Area) => `${a.city}/${a.slug}`;

/** An area page is listed for visitors with any trainers, and indexed only with enough of its own. */
export const areaIndexable = (s: AreaStats | undefined) => (s?.own ?? 0) >= MIN_TRAINERS;
