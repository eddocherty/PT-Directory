"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type FestiveRow = {
  slug: string;
  name: string;
  region: string;
  christmas: boolean;
  newYear: boolean;
  junior: boolean;
  lat?: number;
  lng?: number;
  /** Nearest LocalPT town, when one is close enough to be useful. */
  town?: { slug: string; name: string };
};

type Day = "either" | "christmas" | "newYear";

const R = 3958.8; // miles
function miles(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "");

function Mark({ on, day }: { on: boolean; day: string }) {
  return on ? (
    <span className="text-base font-bold text-accent"><span aria-hidden>✓</span><span className="sr-only">On {day}</span></span>
  ) : (
    <span className="text-line"><span aria-hidden>–</span><span className="sr-only">Not on {day}</span></span>
  );
}

const COLS = {
  both: "grid-cols-[minmax(0,1fr)_3.25rem_3.25rem] sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)_4.5rem_4.5rem]",
  one: "grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]",
};

function Row({ r, dist, ticks }: { r: FestiveRow; dist?: number; ticks: boolean }) {
  return (
    <li className={`grid items-baseline gap-x-3 border-b border-line py-2.5 text-sm ${ticks ? COLS.both : COLS.one}`}>
      <span className="min-w-0">
        <a href={`https://www.parkrun.org.uk/${r.slug}/`} rel="noopener" target="_blank" className="font-semibold hover:text-accent">{r.name}</a>
        {r.junior && <span className="text-muted"> (2k, ages 4 to 14)</span>}
        {dist !== undefined && <span className="whitespace-nowrap text-muted"> · {dist < 1 ? "under a mile" : `${Math.round(dist)} miles`}</span>}
        {r.town && (
          <span className="block text-xs text-muted sm:hidden">
            Trainers near <Link href={`/locations/${r.town.slug}`} className="underline decoration-line underline-offset-2 hover:text-accent">{r.town.name}</Link>
          </span>
        )}
      </span>
      <span className="hidden min-w-0 text-muted sm:block">
        {r.town ? (
          <Link href={`/locations/${r.town.slug}`} className="hover:text-accent">
            <span className="underline decoration-line underline-offset-2">{r.town.name}</span> <span className="text-xs">PTs</span>
          </Link>
        ) : (
          ""
        )}
      </span>
      {ticks && (
        <>
          <span className="text-center"><Mark on={r.christmas} day="Christmas Day" /></span>
          <span className="text-center"><Mark on={r.newYear} day="New Year's Day" /></span>
        </>
      )}
    </li>
  );
}

function Head({ label, count, ticks }: { label?: string; count?: number; ticks: boolean }) {
  return (
    <div className={`grid items-baseline gap-x-3 border-b-2 border-ink pb-2 text-xs font-bold uppercase tracking-wider ${ticks ? COLS.both : COLS.one}`}>
      <span className="min-w-0 normal-case tracking-normal">
        {label && <span className="display text-xl sm:text-2xl">{label}</span>}
        {count !== undefined && <span className="ml-2 text-sm font-semibold text-muted">{count}</span>}
      </span>
      <span className="hidden text-muted sm:block">Trainers near</span>
      {ticks && (
        <>
          <span className="text-center">25 Dec</span>
          <span className="text-center">1 Jan</span>
        </>
      )}
    </div>
  );
}

/**
 * Search, day filter and "near me" over the festive parkrun list. Everything is in the HTML before any script runs.
 * With `only`, the list is already one day's runs: the day filter and the tick columns are left out.
 */
export function FestiveParkrunFinder({ rows, regions, only }: { rows: FestiveRow[]; regions: readonly string[]; only?: "newYear" }) {
  const [q, setQ] = useState("");
  const [day, setDay] = useState<Day>(only ?? "either");
  const ticks = !only;
  const [loc, setLoc] = useState<"idle" | "busy" | "denied" | { lat: number; lng: number }>("idle");

  const shown = useMemo(() => {
    const f = fold(q.trim());
    return rows.filter(
      (r) =>
        (day === "either" || r[day]) &&
        (!f || fold(r.name).includes(f) || (r.town && fold(r.town.name).includes(f)) || fold(r.region).includes(f)),
    );
  }, [rows, q, day]);

  const near =
    typeof loc === "object"
      ? shown
          .filter((r) => r.lat !== undefined && r.lng !== undefined)
          .map((r) => ({ r, d: miles(loc, { lat: r.lat!, lng: r.lng! }) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 12)
      : null;

  const findMe = () => {
    if (!("geolocation" in navigator)) return setLoc("denied");
    setLoc("busy");
    navigator.geolocation.getCurrentPosition(
      (p) => setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setLoc("denied"),
      { maximumAge: 600_000, timeout: 10_000, enableHighAccuracy: false },
    );
  };

  const days: { key: Day; label: string }[] = [
    { key: "either", label: "Either day" },
    { key: "christmas", label: "Christmas Day" },
    { key: "newYear", label: "New Year’s Day" },
  ];

  return (
    <div>
      <div className="grid gap-6 border-t-2 border-ink pt-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <label className="block">
          <span className="eyebrow block text-accent">Find your parkrun</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Town, park or region, e.g. Leeds or Bushy"
            className="input mt-2 block max-w-xl"
          />
        </label>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3">
          {ticks && <div role="group" aria-label="Which day" className="flex flex-wrap gap-x-5 gap-y-2">
            {days.map((d) => (
              <button
                key={d.key}
                type="button"
                aria-pressed={day === d.key}
                onClick={() => setDay(d.key)}
                className={`border-b-4 pb-1 text-sm font-bold transition ${day === d.key ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                {d.label}
              </button>
            ))}
          </div>}
          {typeof loc === "object" ? (
            <button type="button" onClick={() => setLoc("idle")} className="border-b-4 border-ink pb-1 text-sm font-bold hover:text-accent">Show all by region</button>
          ) : (
            <button type="button" onClick={findMe} disabled={loc === "busy"} className="border-b-4 border-ink pb-1 text-sm font-bold hover:text-accent">
              {loc === "busy" ? "Finding you…" : "Nearest to me"}
            </button>
          )}
        </div>
      </div>
      {loc === "denied" && <p className="mt-3 text-sm text-muted">We couldn’t get your location. Type your town in the box instead.</p>}
      <p className="mt-3 text-sm text-muted" aria-live="polite">
        {near
          ? `The ${near.length} nearest to you. Your location stays on your device.`
          : `${shown.length} ${shown.length === 1 ? "parkrun" : "parkruns"}${day === "christmas" ? " on Christmas Day" : day === "newYear" ? " on New Year’s Day" : " on Christmas Day, New Year’s Day or both"}${q.trim() ? ` matching “${q.trim()}”` : ""}.`}
      </p>

      {near ? (
        <div className="mt-6">
          <Head ticks={ticks} />
          <ul>{near.map(({ r, d }) => <Row key={r.slug} r={r} dist={d} ticks={ticks} />)}</ul>
        </div>
      ) : (
        <div className="mt-4 space-y-12">
          {regions.map((region) => {
            const list = shown.filter((r) => r.region === region);
            if (!list.length) return null;
            const id = region.toLowerCase().replace(/[^a-z]+/g, "-");
            return (
              <section key={region} id={id} className="scroll-mt-24">
                <Head label={region} count={list.length} ticks={ticks} />
                <ul>{list.map((r) => <Row key={r.slug} r={r} ticks={ticks} />)}</ul>
              </section>
            );
          })}
          {!shown.length && <p className="border-t border-line py-6 text-muted">No parkruns match that. Try a nearby town, or check the full list on parkrun’s own page.</p>}
        </div>
      )}
    </div>
  );
}
