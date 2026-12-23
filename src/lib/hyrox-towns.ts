import { exactMiles } from "./geocode";
import { hyroxEvents, type HyroxEvent } from "./hyrox";
import { GOAL_REPEAT_SHARE, nearestTown, townFor } from "./stats";
import { CITIES, type City } from "./taxonomy";
import { MIN_TRAINERS, TOWN_RADIUS } from "./topics";
import { placedTrainersMentioning, type MentioningTrainer } from "./trainers";

export type HyroxCoach = MentioningTrainer & { distance_miles: number };
export type HyroxTown = { city: City; coaches: HyroxCoach[]; own: number };

/** In-person HYROX coaches around each town, from the full list. Kept apart from the database read so it is easy to check. */
export function groupByTown(trainers: MentioningTrainer[], towns: City[] = CITIES): HyroxTown[] {
  const placed = trainers.flatMap((t) => {
    if (!t.in_person || !t.point) return [];
    // A coach belongs to the town on their listing, or to the nearest one when we don't cover that place.
    return [{ t, point: t.point, home: (townFor(t.city) ?? nearestTown(t.point).city).slug }];
  });
  const found = towns.flatMap((city) => {
    const own = placed.filter((x) => x.home === city.slug).length;
    if (own < MIN_TRAINERS) return [];
    const coaches = placed
      .map(({ t, point, home }) => ({ home, coach: { ...t, distance_miles: exactMiles(point, city) } }))
      .filter((x) => x.home === city.slug || x.coach.distance_miles <= TOWN_RADIUS)
      .map((x) => x.coach)
      .sort((a, b) => a.distance_miles - b.distance_miles || a.name.localeCompare(b.name));
    return [{ city, coaches, own }];
  });
  // Next-door towns can share almost the same list (Salford and Manchester did), so only one keeps it.
  // The better-known place goes first, so a few new Salford coaches can't take Manchester's page down.
  const kept: HyroxTown[] = [];
  for (const t of [...found].sort((a, b) => Number(b.city.popular ?? false) - Number(a.city.popular ?? false) || b.own - a.own || a.city.name.localeCompare(b.city.name))) {
    const repeats = kept.some((k) => {
      const theirs = new Set(k.coaches.map((c) => c.id));
      return t.coaches.filter((c) => theirs.has(c.id)).length / t.coaches.length >= GOAL_REPEAT_SHARE;
    });
    if (!repeats) kept.push(t);
  }
  return kept;
}

/**
 * Towns with their own HYROX page: at least three in-person coaches based there, the same bar as every other town page.
 * Fewer than that and the page would only repeat a neighbour's list.
 */
export async function hyroxTowns(): Promise<HyroxTown[]> {
  return groupByTown(await placedTrainersMentioning("hyrox").catch(() => []));
}

/** UK HYROX events still to come, nearest to a town first. */
export function eventsFrom(city: City): { event: HyroxEvent; miles: number }[] {
  return hyroxEvents()
    .flatMap((event) => {
      const at = CITIES.find((c) => c.slug === event.town);
      return at ? [{ event, miles: exactMiles(city, at) }] : [];
    })
    .sort((a, b) => a.miles - b.miles);
}
