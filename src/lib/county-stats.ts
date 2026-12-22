import { unstable_cache } from "next/cache";
import { shared } from "./shared";
import { CITIES } from "./taxonomy";
import { COUNTIES } from "./stats";
import { allTrainers } from "./trainers";
import { milesBetween } from "./geocode";

/** Listings per county, for the UK fitness map and its charts. Each trainer counts once, in the county of the
 *  nearest town we cover, so the numbers add up to the UK total. */
export type CountyCount = { slug: string; name: string; nation: string; lat: number; lng: number; total: number; pilates: number; towns: number };

export const PILATES_STYLES = ["pilates", "reformer-pilates"];

export const countyCounts = shared(unstable_cache(
  async (): Promise<CountyCount[]> => {
    const countyOf = new Map(CITIES.map((c) => [c.slug, c.county]));
    const tally = new Map<string, { total: number; pilates: number }>();
    for (const { point, styles } of await allTrainers()) {
      if (!point) continue;
      let best: { slug: string; d: number } | undefined;
      for (const c of CITIES) {
        const d = milesBetween(point, c);
        if (!best || d < best.d) best = { slug: c.slug, d };
      }
      if (!best) continue;
      const county = countyOf.get(best.slug)!;
      const t = tally.get(county) ?? { total: 0, pilates: 0 };
      t.total += 1;
      if (styles.some((s) => PILATES_STYLES.includes(s))) t.pilates += 1;
      tally.set(county, t);
    }
    return COUNTIES.map((c) => {
      const t = tally.get(c.name) ?? { total: 0, pilates: 0 };
      const lat = c.towns.reduce((s, x) => s + x.lat, 0) / c.towns.length;
      const lng = c.towns.reduce((s, x) => s + x.lng, 0) / c.towns.length;
      return { slug: c.slug, name: c.name, nation: c.nation, lat, lng, towns: c.towns.length, ...t };
    });
  },
  ["county-counts-v2", String(CITIES.length)],
  { revalidate: 60 * 60 * 6 },
));

export type MapView = "all" | "pilates" | "pt";
export const MAP_VIEWS: Record<MapView, { label: string; title: string; file: string; count: (c: CountyCount) => number }> = {
  all: { label: "Everyone listed", title: "Independent personal trainers, Pilates instructors and studios by UK county", file: "uk-fitness-trainers-by-county", count: (c) => c.total },
  pilates: { label: "Pilates", title: "Pilates instructors and studios by UK county", file: "uk-pilates-studios-by-county", count: (c) => c.pilates },
  pt: { label: "Personal trainers", title: "Independent personal trainers and PT studios by UK county (not Pilates)", file: "uk-personal-trainers-by-county", count: (c) => c.total - c.pilates },
};

export const FITNESS_MAP_PATH = "/fitness-map";
