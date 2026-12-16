"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Arrow } from "./Arrow";

export type FinderTown = { name: string; lat: number; lng: number; href: string; count: number; label: string };

function miles(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

/**
 * "Find a trainer near you" under each calculator: the visitor's nearest town (location stays on their device) or
 * a town picker, leading to that town's page for the specialism that fits the calculator.
 */
export function TrainerFinder({ towns, heading, fallback }: { towns: FinderTown[]; heading: string; fallback: { href: string; label: string } }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "denied" | FinderTown>("idle");
  const find = () => {
    if (!("geolocation" in navigator)) return setState("denied");
    setState("busy");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const me = { lat: p.coords.latitude, lng: p.coords.longitude };
        const best = towns.reduce<{ t: FinderTown; d: number } | null>((b, t) => {
          const d = miles(me, t);
          return !b || d < b.d ? { t, d } : b;
        }, null);
        setState(best && best.d < 60 ? best.t : "denied");
      },
      () => setState("denied"),
      { maximumAge: 600_000, timeout: 10_000, enableHighAccuracy: false },
    );
  };
  const sorted = [...towns].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section className="border-t-2 border-ink pt-4" aria-labelledby="finder-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="finder-heading" className="display text-2xl sm:text-3xl">{heading}</h2>
        {typeof state !== "object" && (
          <button type="button" onClick={find} disabled={state === "busy"} className="border-b-4 border-accent pb-1 font-bold hover:text-accent">
            {state === "busy" ? "Finding you…" : "Use my location"}
          </button>
        )}
      </div>
      {typeof state === "object" ? (
        <Link href={state.href} className="group mt-4 flex items-baseline justify-between gap-4 border-b border-line py-3">
          <span className="min-w-0"><span className="text-lg font-semibold group-hover:text-accent">{state.label}</span> <span className="text-sm text-muted">your nearest town</span></span>
          <span className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold tabular-nums text-muted">{state.count} listed <Arrow className="h-4 w-4 text-ink transition group-hover:translate-x-1" /></span>
        </Link>
      ) : (
        <p className="mt-2 text-sm text-muted">
          {state === "denied" ? "We couldn’t place you near a town we cover. Pick your town instead." : "Independent trainers near you, nearest first. Your location stays on your device."}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <label className="flex min-w-0 flex-col text-sm text-muted">
          Or pick your town
          <select defaultValue="" onChange={(e) => e.target.value && router.push(e.target.value)} className="input mt-1 max-w-full text-base text-ink">
            <option value="" disabled>Choose a town</option>
            {sorted.map((t) => (
              <option key={t.href} value={t.href}>{t.name} ({t.count})</option>
            ))}
          </select>
        </label>
        <Link href={fallback.href} className="pb-2 text-sm font-semibold underline hover:text-accent">{fallback.label}</Link>
      </div>
    </section>
  );
}
