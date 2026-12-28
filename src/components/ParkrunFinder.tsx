"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

/** [course slug, name, lat, lng, junior, nearest town, town slug]: kept short because the page carries every UK event. */
export type ParkrunTuple = [string, string, number, number, 0 | 1, string, string];

const SHOWN = 15;
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "");
function miles(a: { lat: number; lng: number }, lat: number, lng: number) {
  const rad = Math.PI / 180;
  const h = Math.sin(((lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(lat * rad) * Math.sin(((lng - a.lng) * rad) / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

/** Type a town or a park, or use your location, to find the nearest parkruns. The location never leaves the browser. */
export function ParkrunFinder({ events, towns }: { events: ParkrunTuple[]; towns: [string, number, number][] }) {
  const [q, setQ] = useState("");
  const [juniors, setJuniors] = useState(false);
  const [loc, setLoc] = useState<"idle" | "busy" | "denied" | { lat: number; lng: number }>("idle");

  const { list, from } = useMemo(() => {
    const pool = events.filter((e) => (juniors ? e[4] === 1 : e[4] === 0));
    const f = fold(q.trim());
    // A town name sorts by distance from its centre, so "Leeds" finds parks that don't have Leeds in their name.
    const town = f.length > 2 ? (towns.find((t) => fold(t[0]) === f) ?? towns.find((t) => fold(t[0]).startsWith(f))) : undefined;
    const named = f ? pool.filter((e) => fold(e[1]).includes(f)) : [];
    const point = f ? (town ? { lat: town[1], lng: town[2] } : null) : typeof loc === "object" ? loc : null;
    if (point) {
      const near = pool.map((e) => ({ e, d: miles(point, e[2], e[3]) as number | undefined })).sort((a, b) => a.d! - b.d!).slice(0, SHOWN);
      return { list: near, from: town ? town[0] : "you" };
    }
    return { list: named.slice(0, SHOWN).map((e) => ({ e, d: undefined as number | undefined })), from: undefined };
  }, [events, towns, q, juniors, loc]);

  const findMe = () => {
    setQ("");
    if (!("geolocation" in navigator)) return setLoc("denied");
    setLoc("busy");
    navigator.geolocation.getCurrentPosition(
      (p) => setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setLoc("denied"),
      { maximumAge: 600_000, timeout: 10_000, enableHighAccuracy: false },
    );
  };
  const asked = !!q.trim() || typeof loc === "object";

  return (
    <div className="border-t-2 border-ink pt-5">
      <label className="block">
        <span className="eyebrow block text-accent">Find your nearest parkrun</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Town or park, e.g. Leeds or Bushy" className="input mt-2 block" />
      </label>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
        <button type="button" onClick={findMe} disabled={loc === "busy"} className="border-b-4 border-accent pb-1 text-sm font-bold hover:text-accent">{loc === "busy" ? "Finding you…" : "Nearest to me"}</button>
        {[false, true].map((j) => (
          <button key={String(j)} type="button" aria-pressed={juniors === j} onClick={() => setJuniors(j)} className={`border-b-4 pb-1 text-sm font-bold ${juniors === j ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}>{j ? "Junior 2k" : "5k"}</button>
        ))}
      </div>
      {loc === "denied" && <p className="mt-3 text-sm text-muted">We couldn’t get your location. Type your town in the box instead.</p>}
      <div aria-live="polite">
        {asked && (list.length ? (
          <>
            <p className="mt-4 text-sm text-muted">{from ? `Nearest to ${from}, in a straight line.` : `${list.length} matching.`}</p>
            <ul className="mt-2 border-t border-line">
              {list.map(({ e, d }) => (
                <li key={e[0]} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm">
                  <span className="min-w-0">
                    <a href={`https://www.parkrun.org.uk/${e[0]}/`} rel="noopener" target="_blank" className="font-semibold hover:text-accent">{e[1]}</a>
                    <span className="block text-xs text-muted">Trainers near <Link href={`/locations/${e[6]}`} className="underline decoration-line underline-offset-2 hover:text-accent">{e[5]}</Link></span>
                  </span>
                  {d !== undefined && <span className="shrink-0 tabular-nums text-muted">{d < 1 ? "under a mile" : `${Math.round(d)} ${Math.round(d) === 1 ? "mile" : "miles"}`}</span>}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-4 text-sm text-muted">No parkrun matches that. Try the nearest bigger town.</p>
        ))}
      </div>
    </div>
  );
}
