import Link from "next/link";
import { CITIES } from "@/lib/taxonomy";
import { raceWhen, type Race } from "@/lib/races";
import { raceColour } from "@/lib/raceColours";
import { MapHover } from "./MapHover";
import { UK_OUTLINE, UK_H, UK_W, ukX, ukY } from "./UkTownMap";

/**
 * Every upcoming race as a dot on the UK outline, one dot per town, sized by how many races start there
 * and coloured by the next one's distance. Hovering (or the slow automatic tour) shows the town and its
 * next race; the dot opens that race's page.
 */
export function RaceMap({ races, className = "" }: { races: Race[]; className?: string }) {
  const towns = new Map<string, Race[]>();
  for (const r of races) towns.set(r.town, [...(towns.get(r.town) ?? []), r]);
  const dots = [...towns.entries()].flatMap(([slug, rs]) => {
    const c = CITIES.find((t) => t.slug === slug);
    return c ? [{ c, rs }] : [];
  });
  return (
    <MapHover className={className}>
      <svg viewBox={`-1 -1 ${UK_W + 2} ${UK_H + 2}`} className="h-full w-auto overflow-visible" role="group" aria-label="Map of upcoming UK running races">
        <path d={UK_OUTLINE} className="fill-soft stroke-ink/25" strokeWidth={0.3} strokeLinejoin="round" />
        {dots.map(({ c, rs }) => {
          const next = rs[0];
          const r = 0.75 + Math.sqrt(rs.length) * 0.45;
          const more = rs.length > 1 ? ` · ${rs.length} races` : "";
          return (
            <Link key={c.slug} href={`/races/${next.slug}`} data-town={next.name} data-has="1" data-count={`${raceWhen(next)} · ${next.place.length <= 28 ? next.place : c.name}${more}`} aria-label={`${next.name}, ${raceWhen(next)}`} className="group/dot outline-none">
              <circle cx={ukX(c.lng)} cy={ukY(c.lat)} r={Math.max(r, 1.4)} className="fill-transparent" />
              <circle cx={ukX(c.lng)} cy={ukY(c.lat)} r={r} fill={raceColour(next)} fillOpacity={0.85} stroke="#fff" strokeWidth={0.25} className="pointer-events-none transition group-hover/dot:fill-ink group-focus-visible/dot:fill-ink [.is-active>&]:fill-ink" />
            </Link>
          );
        })}
      </svg>
    </MapHover>
  );
}
