import { unstable_cache } from "next/cache";
import { shared } from "./shared";
import { CITIES, FITNESS_GOALS, type City } from "./taxonomy";
import { FEMALE, TOPICS, MIN_TRAINERS, TOWN_RADIUS, topicLower, type Topic } from "./topics";
import { allTrainers, type TrainerSummary } from "./trainers";
import { exactMiles, milesBetween } from "./geocode";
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

/**
 * Measures every trainer against a set of places (towns, or city neighbourhoods) in one pass: who is within the radius of
 * each place, nearest first, and which place each trainer is closest to, however far away it is.
 */
async function placeTrainers<P extends { lat: number; lng: number }>(places: P[], radius: number) {
  const inside: TrainerSummary[][] = places.map(() => []);
  const closest: TrainerSummary[][] = places.map(() => []);
  for (const { point, ...t } of await allTrainers()) {
    if (!point) continue;
    let home = -1, best = Infinity;
    places.forEach((p, i) => {
      const rough = milesBetween(point, p);
      if (rough < best) [home, best] = [i, rough];
      if (rough > radius * 1.01) return;
      const d = exactMiles(point, p);
      if (d <= radius) inside[i].push({ ...t, distance_miles: d });
    });
    if (home >= 0) closest[home].push({ ...t, distance_miles: exactMiles(point, places[home]) });
  }
  const nearestFirst = (a: TrainerSummary, b: TrainerSummary) => a.distance_miles! - b.distance_miles! || a.name.localeCompare(b.name);
  for (const list of [...inside, ...closest]) list.sort(nearestFirst);
  return { inside, closest };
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

function count(list: TrainerSummary[]) {
  const topics: Record<string, number> = {};
  for (const t of list) for (const s of tagsOf(t)) topics[s] = (topics[s] ?? 0) + 1;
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
    const placed = await placeTrainers(CITIES, TOWN_RADIUS);
    const out: Record<string, TownStats> = {};
    CITIES.forEach((c, i) => {
      const inside = placed.inside[i];
      const mine = placed.closest[i];
      const extras = mine.filter((t) => t.distance_miles! > TOWN_RADIUS);
      const all = [...inside, ...extras];
      out[c.slug] = all.length
        ? {
            slug: c.slug,
            total: all.length,
            near: inside.length,
            extras,
            own: mine.length,
            ownTopics: count(mine),
            online: all.filter((t) => t.online).length,
            homeVisits: all.filter((t) => t.home_visits).length,
            topics: count(all),
            districts: tally(mine.map((t) => t.postcode_district?.trim().toUpperCase() || null)),
            sports: tally(all.flatMap((t) => t.sports)),
            places: tally(all.map((t) => placeName(t.city))),
          }
        : empty(c.slug);
    });
    return out;
  },
  // The town count and radius are in the key so a deploy that changes either gets fresh stats straight away.
  ["all-town-stats-v8", String(CITIES.length), String(TOWN_RADIUS)],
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

/**
 * The specialisms a page may link to: only the ones Google is allowed to index. A crawl on 22 Dec 2026 found 21,000 of
 * our 60,000 location links pointing at 2,028 noindexed town pages, which wastes both crawling and link strength. Those
 * pages stay live, linked from their UK specialism page and reachable through the filters on every town page.
 */
export const linkableTopics = (s: TownStats) => liveTopics(s).filter((x) => townTopicIndexable(s, x.topic.slug));

/** The nearest towns whose own page for a specialism is indexed, for "nearby towns" links. */
export const nearbyTopicTowns = (city: City, stats: Record<string, TownStats>, topic: string, n = 6): City[] =>
  nearbyTowns(city, stats, CITIES.length, topic).filter((c) => townTopicIndexable(stats[c.slug], topic)).slice(0, n);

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
    const all = await allTrainers();
    const topics = count(all);
    return {
      total: all.length,
      online: all.filter((t) => t.online).length,
      topics: Object.fromEntries(TOPICS.map((t) => [t.slug, topics[t.slug] ?? 0])),
    };
  },
  ["uk-counts-v5"],
  { revalidate: DAY / 4 },
));

export type AreaStats = { total: number; own: number; online: number; topics: Record<string, number> };

/** Trainer counts for every city neighbourhood. Like towns, each trainer belongs to their nearest area, and only
 *  areas with enough trainers of their own are indexed, so Clapham and Battersea don't compete with the same list. */
export const allAreaStats = shared(unstable_cache(
  async (): Promise<Record<string, AreaStats>> => {
    const { inside, closest } = await placeTrainers(AREAS, AREA_RADIUS);
    const out: Record<string, AreaStats> = {};
    AREAS.forEach((a, i) => {
      out[areaKey(a)] = {
        total: inside[i].length,
        own: closest[i].filter((t) => t.distance_miles! <= AREA_RADIUS).length,
        online: inside[i].filter((t) => t.online).length,
        topics: count(inside[i]),
      };
    });
    return out;
  },
  ["all-area-stats-v5", String(AREAS.length)],
  { revalidate: DAY / 4 },
));

export const areaKey = (a: Area) => `${a.city}/${a.slug}`;

/** An area page is listed for visitors with any trainers, and indexed only with enough of its own. */
export const areaIndexable = (s: AreaStats | undefined) => (s?.own ?? 0) >= MIN_TRAINERS;
