import Link from "next/link";
import { CITIES } from "@/lib/taxonomy";
import type { TownStats } from "@/lib/stats";
import { BRAND } from "@/brand";
import { MapHover } from "./MapHover";

import { UK_OUTLINE, W, H, x, y } from "@/lib/uk-outline";

/** Every town we cover, as a dot on a UK outline, sized by how many trainers are listed there. Each dot links to its town page. */
export function UkTownMap({ stats, className = "" }: { stats: Record<string, TownStats>; className?: string }) {
  return (
    <MapHover className={className}>
    <svg viewBox={`-1 -1 ${W + 2} ${H + 2}`} className="h-full w-auto overflow-visible" role="group" aria-label={`Map of the UK towns and cities ${BRAND.name} covers`}>
      <path d={UK_OUTLINE} className="fill-paper stroke-accent/40" strokeWidth={0.3} strokeLinejoin="round" />
      {CITIES.map((c) => {
        const n = stats[c.slug]?.total ?? 0;
        const r = n ? 0.5 + Math.sqrt(n) * 0.12 : 0.4;
        return (
          <Link key={c.slug} href={`/locations/${c.slug}`} data-town={c.name} data-has={n ? "1" : "0"} data-count={n ? `${n} ${n === 1 ? "trainer" : "trainers"}` : "Trainers nearby"} aria-label={n ? `${c.name}, ${n} trainers` : c.name} className="group/dot outline-none">
            {/* Bigger invisible hit area, so small dots are easy to land on */}
            <circle cx={x(c.lng)} cy={y(c.lat)} r={Math.max(r, 1.1)} className="fill-transparent" />
            <circle cx={x(c.lng)} cy={y(c.lat)} r={r} data-r={r} className={`map-dot pointer-events-none ${n ? "fill-accent/75 group-hover/dot:fill-ink group-focus-visible/dot:fill-ink" : "fill-ink/20 group-hover/dot:fill-ink"}`} />
          </Link>
        );
      })}
    </svg>
    </MapHover>
  );
}

/** The outline and projection, for the small "where in the UK" locator on paid profiles. */
export { UK_OUTLINE, W as UK_W, H as UK_H, x as ukX, y as ukY };
