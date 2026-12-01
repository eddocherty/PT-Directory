import { unstable_cache } from "next/cache";
import { milesBetween } from "./geocode";

/**
 * parkrun events near each town, from parkrun's own public event list (the one its course map uses).
 * Only names, coordinates and course page slugs are kept: we never show times or locations from the feed,
 * because the feed's free-text location field is sometimes wrong and start times vary by event.
 */
const FEED = process.env.PARKRUN_FEED_URL || "https://images.parkrun.com/events.json";
const UK = 97;
const DAY = 60 * 60 * 24;

export type ParkrunEvent = {
  /** Course page slug: parkrun.org.uk/<slug>/ */
  slug: string;
  /** "Woodhouse Moor parkrun" */
  name: string;
  lat: number;
  lng: number;
  junior: boolean;
};

type Feature = {
  geometry?: { coordinates?: [number, number] };
  properties?: { eventname?: string; EventLongName?: string; countrycode?: number; seriesid?: number };
};

/** Every UK parkrun and junior parkrun, cached for a week. Failures throw, so a bad fetch is never cached. */
const cachedParkruns = unstable_cache(
  async (): Promise<ParkrunEvent[]> => {
    const res = await fetch(FEED, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`parkrun feed ${res.status}`);
    const json = (await res.json()) as { events?: { features?: Feature[] } };
    const events = (json.events?.features ?? []).flatMap((f) => {
      const p = f.properties;
      const c = f.geometry?.coordinates;
      if (!p || !c || p.countrycode !== UK || !p.eventname || !p.EventLongName) return [];
      // Long names sometimes add the town after a comma ("Pollok parkrun, Glasgow"); the course name is enough.
      const name = p.EventLongName.replace(/\s*,.*$/, "").trim();
      return [{ slug: p.eventname, name, lat: c[1], lng: c[0], junior: p.seriesid === 2 }];
    });
    if (!events.length) throw new Error("parkrun feed had no UK events");
    return events;
  },
  ["uk-parkruns-v1"],
  { revalidate: DAY * 7 },
);

/** The UK list, or an empty list (which hides the section) when the feed can't be reached. */
export async function ukParkruns(): Promise<ParkrunEvent[]> {
  try {
    return await cachedParkruns();
  } catch (e) {
    console.error("parkrun feed", e);
    return [];
  }
}

export const PARKRUN_RADIUS = 8;
const NEAREST_MAX = 20;

export type NearbyParkruns = {
  /** Up to five 5k events within the radius, nearest first. */
  closest: { event: ParkrunEvent; miles: number }[];
  /** How many 5k events are within the radius. */
  total: number;
  /** How many junior (2k) events are within the radius. */
  juniors: number;
  /** The nearest 5k event when none are within the radius, so the section can still say how far it is. */
  nearest?: { event: ParkrunEvent; miles: number };
};

export function parkrunsNear(point: { lat: number; lng: number }, events: ParkrunEvent[]): NearbyParkruns | null {
  if (!events.length) return null;
  const all = events.map((event) => ({ event, miles: milesBetween(point, event) })).sort((a, b) => a.miles - b.miles);
  const within = all.filter((x) => x.miles <= PARKRUN_RADIUS);
  const fiveK = within.filter((x) => !x.event.junior);
  return {
    closest: fiveK.slice(0, 5),
    total: fiveK.length,
    juniors: within.length - fiveK.length,
    // Past this, a "nearest parkrun" stops being local and the section is left off.
    nearest: fiveK.length ? undefined : all.find((x) => !x.event.junior && x.miles <= NEAREST_MAX),
  };
}

export const parkrunUrl = (e: ParkrunEvent) => `https://www.parkrun.org.uk/${e.slug}/`;
