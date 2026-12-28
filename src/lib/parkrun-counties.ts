import { milesBetween } from "./geocode";
import { ukParkruns, type ParkrunEvent } from "./parkrun";
import { COUNTIES } from "./stats";
import { CITIES, type City } from "./taxonomy";

export type PlacedParkrun = ParkrunEvent & { town: City; miles: number };
export type ParkrunCounty = { county: (typeof COUNTIES)[number]; events: PlacedParkrun[] };

/** Fewer events than this and a county's page is kept out of Google. */
export const MIN_PARKRUNS = 3;

/**
 * Every UK parkrun under the county of the town we cover that is nearest to it. Close to a border that can be the
 * county next door, so pages say "in and around" and give the distance from the town.
 */
export async function placedParkruns(): Promise<PlacedParkrun[]> {
  return (await ukParkruns()).map((e) => {
    let town = CITIES[0];
    let best = Infinity;
    for (const c of CITIES) {
      const d = milesBetween(e, c);
      if (d < best) [town, best] = [c, d];
    }
    return { ...e, town, miles: best };
  });
}

/** Every county with a parkrun, A to Z. Empty when parkrun's list can't be reached. */
export async function parkrunCounties(): Promise<ParkrunCounty[]> {
  const all = await placedParkruns();
  return COUNTIES.map((county) => ({
    county,
    events: all.filter((e) => e.town.county === county.name).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((c) => c.events.length);
}

/** "Bushy" rather than "Bushy parkrun", for lists where every row is a parkrun. */
export const shortName = (e: ParkrunEvent) => e.name.replace(/\s*(junior )?parkrun$/i, "");

/** The next Saturday (or today, on a Saturday) as "Saturday 2 January", UK time. */
export function nextSaturday(now = new Date()) {
  const [y, m, d] = now.toLocaleDateString("en-CA", { timeZone: "Europe/London" }).split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d, 12));
  day.setUTCDate(day.getUTCDate() + ((6 - day.getUTCDay() + 7) % 7));
  return day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}
