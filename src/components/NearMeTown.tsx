"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type NearTown = { slug: string; name: string; lat: number; lng: number };

const R = 3958.8; // miles
function miles(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * "Use my location" for the "personal trainer near me" searches (Dec 2026: ~900 impressions a week at position 50-60).
 * The browser gives a rough location, which never leaves the device: the nearest town we cover is worked out here and
 * the visitor goes to that town's page (or its page for this specialism), so "near me" lands on a real local page.
 */
export function NearMeTown({ towns, path = "", label = "Use my location", className = "" }: { towns: NearTown[]; path?: string; label?: string; className?: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "denied" | "far">("idle");
  const find = () => {
    if (!("geolocation" in navigator)) return setState("denied");
    setState("busy");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const here = { lat: p.coords.latitude, lng: p.coords.longitude };
        const best = towns.map((t) => ({ t, d: miles(here, t) })).sort((a, b) => a.d - b.d)[0];
        // Outside the UK (or a wildly wrong fix): don't send people to a town hundreds of miles away.
        if (!best || best.d > 60) return setState("far");
        router.push(`/locations/${best.t.slug}${path}`);
      },
      () => setState("denied"),
      { maximumAge: 600_000, timeout: 10_000, enableHighAccuracy: false },
    );
  };
  return (
    <span className={className}>
      <button type="button" onClick={find} disabled={state === "busy"} className="border-b-4 border-accent pb-0.5 font-bold hover:text-accent">
        {state === "busy" ? "Finding you…" : label}
      </button>
      {state === "denied" && <span className="ml-3 text-sm text-muted">We couldn’t get your location. Type your town or postcode instead.</span>}
      {state === "far" && <span className="ml-3 text-sm text-muted">You look to be outside the UK. Try online coaching instead.</span>}
    </span>
  );
}
