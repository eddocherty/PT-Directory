"use client";

import Link from "next/link";
import { useState } from "react";
import { MapHover } from "./MapHover";
import { UK_OUTLINE, W, H, x, y } from "@/lib/uk-outline";

export type MapCounty = { slug: string; name: string; lat: number; lng: number; total: number; pilates: number; linked: boolean };
type View = "all" | "pilates" | "pt";

const VIEWS: { value: View; label: string; noun: string; count: (c: MapCounty) => number }[] = [
  { value: "all", label: "Everyone", noun: "listed", count: (c) => c.total },
  { value: "pilates", label: "Pilates", noun: "Pilates", count: (c) => c.pilates },
  { value: "pt", label: "Personal trainers", noun: "personal trainers", count: (c) => c.total - c.pilates },
];

/** The interactive version of the UK fitness map: one dot per county, sized by listings, with a switch between
 *  everyone, Pilates and personal trainers, and a ruled "most listed" list beside it. */
export function FitnessMap({ counties }: { counties: MapCounty[] }) {
  const [view, setView] = useState<View>("all");
  const v = VIEWS.find((x) => x.value === view)!;
  const max = Math.max(1, ...counties.map(v.count));
  const ranked = [...counties].filter((c) => v.count(c) > 0).sort((a, b) => v.count(b) - v.count(a) || a.name.localeCompare(b.name));
  const total = counties.reduce((s, c) => s + v.count(c), 0);

  return (
    <div>
      <div role="radiogroup" aria-label="Show" className="flex flex-wrap gap-x-6 gap-y-1 border-b border-line">
        {VIEWS.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={view === o.value}
            onClick={() => setView(o.value)}
            className={`-mb-px border-b-4 py-2 font-semibold transition ${view === o.value ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <MapHover className="relative mx-auto h-[70vh] max-h-[760px] min-h-[420px] w-full">
          <svg viewBox={`-1 -1 ${W + 2} ${H + 2}`} className="mx-auto h-full w-auto overflow-visible" role="group" aria-label={`Map of the UK: ${total.toLocaleString("en-GB")} ${v.noun === "listed" ? "trainers and studios" : v.noun} listed, by county`}>
            <path d={UK_OUTLINE} className="fill-soft stroke-accent/40" strokeWidth={0.3} strokeLinejoin="round" />
            {[...counties].sort((a, b) => v.count(b) - v.count(a)).map((c) => {
              const k = v.count(c);
              const r = k ? 0.55 + 3 * Math.sqrt(k / max) : 0.35;
              const dot = (
                <>
                  <circle cx={x(c.lng)} cy={y(c.lat)} r={Math.max(r, 1.1)} className="fill-transparent" />
                  <circle cx={x(c.lng)} cy={y(c.lat)} r={r} strokeWidth={0.15} className={`pointer-events-none stroke-paper transition-[r] duration-500 motion-reduce:transition-none ${k ? "fill-accent/70 group-hover/dot:fill-ink group-focus-visible/dot:fill-ink" : "fill-ink/20"}`} />
                </>
              );
              const label = `${k.toLocaleString("en-GB")} ${view === "all" ? "listed" : v.noun}`;
              return c.linked ? (
                <Link key={c.slug} href={`/counties/${c.slug}`} data-town={c.name} data-has={k ? "1" : "0"} data-count={label} aria-label={`${c.name}, ${label}`} className="group/dot outline-none">
                  {dot}
                </Link>
              ) : (
                <g key={c.slug} data-town={c.name} data-has={k ? "1" : "0"} data-count={label} className="group/dot">{dot}</g>
              );
            })}
          </svg>
        </MapHover>
        <div>
          <p className="flex items-baseline justify-between border-b-2 border-ink pb-2">
            <span className="eyebrow text-muted">Most listed</span>
            <span className="text-sm tabular-nums text-muted">{total.toLocaleString("en-GB")} in all</span>
          </p>
          <ol>
            {ranked.slice(0, 15).map((c, i) => (
              <li key={c.slug}>
                {c.linked ? (
                  <Link href={`/counties/${c.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                    <span className="min-w-0"><span className="mr-3 inline-block w-5 text-sm tabular-nums text-muted">{i + 1}</span><span className="font-semibold group-hover:text-accent">{c.name}</span></span>
                    <span className="font-bold tabular-nums">{v.count(c).toLocaleString("en-GB")}</span>
                  </Link>
                ) : (
                  <span className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                    <span className="min-w-0"><span className="mr-3 inline-block w-5 text-sm tabular-nums text-muted">{i + 1}</span><span className="font-semibold">{c.name}</span></span>
                    <span className="font-bold tabular-nums">{v.count(c).toLocaleString("en-GB")}</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
