import type { FestiveRow } from "@/components/FestiveParkrunFinder";
import { FESTIVE_PARKRUNS } from "@/lib/festive-parkruns";
import { milesBetween } from "@/lib/geocode";
import { ukParkruns } from "@/lib/parkrun";
import { CITIES } from "@/lib/taxonomy";

/** A parkrun counts as "near" a LocalPT town when it starts within this many miles of the town centre. */
export const FESTIVE_TOWN_MILES = 12;

/** The festive parkrun list with map points and the nearest LocalPT town, for the Christmas and New Year pages. */
export async function festiveRows(): Promise<FestiveRow[]> {
  const coords = new Map((await ukParkruns()).map((e) => [e.slug, e]));
  return FESTIVE_PARKRUNS.map((p) => {
    const at = coords.get(p.slug);
    if (!at) return { ...p };
    let best: { slug: string; name: string; d: number } | undefined;
    for (const c of CITIES) {
      const d = milesBetween(at, c);
      if (d <= FESTIVE_TOWN_MILES && (!best || d < best.d)) best = { slug: c.slug, name: c.name, d };
    }
    return { ...p, lat: at.lat, lng: at.lng, town: best && { slug: best.slug, name: best.name } };
  });
}
