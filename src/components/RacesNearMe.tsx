"use client";

import Link from "next/link";
import { useState } from "react";

type Item = { slug: string; name: string; when: string; distances: string; lat: number; lng: number };

const R = 3958.8; // miles
function miles(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "Races near me": asks the browser for a rough location (never sent anywhere) and sorts the races by distance. */
export function RacesNearMe({ races }: { races: Item[] }) {
  const [state, setState] = useState<"idle" | "busy" | "denied" | { lat: number; lng: number }>("idle");
  const find = () => {
    if (!("geolocation" in navigator)) return setState("denied");
    setState("busy");
    navigator.geolocation.getCurrentPosition(
      (p) => setState({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setState("denied"),
      { maximumAge: 600_000, timeout: 10_000, enableHighAccuracy: false },
    );
  };
  const near = typeof state === "object" ? races.map((r) => ({ r, d: miles(state, r) })).sort((a, b) => a.d - b.d).slice(0, 5) : [];
  return (
    <div className="border-t-2 border-ink">
      <div className="flex flex-wrap items-baseline justify-between gap-3 pt-3">
        <p className="eyebrow text-accent">Races near me</p>
        {typeof state !== "object" && (
          <button type="button" onClick={find} disabled={state === "busy"} className="border-b-4 border-accent pb-1 font-bold hover:text-accent">
            {state === "busy" ? "Finding you…" : "Use my location"}
          </button>
        )}
      </div>
      {state === "denied" && <p className="mt-2 text-sm text-muted">We couldn’t get your location. Browse by month below, or pick your town from the running coaches page.</p>}
      {state === "idle" && <p className="mt-2 text-sm text-muted">Sort every race by how far it is from you. Your location stays on your device.</p>}
      {near.length > 0 && (
        <ul className="mt-2">
          {near.map(({ r, d }) => (
            <li key={r.slug}>
              <Link href={`/races/${r.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                <span className="min-w-0"><span className="font-semibold group-hover:text-accent">{r.name}</span> <span className="text-sm text-muted">{r.when}</span></span>
                <span className="whitespace-nowrap text-sm tabular-nums text-muted">{Math.round(d)} miles</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
