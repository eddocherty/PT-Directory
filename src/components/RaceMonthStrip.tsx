import Link from "next/link";
import type { Race } from "@/lib/races";
import { RACE_KINDS, raceKind } from "@/lib/raceColours";

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * The race year at a glance: one column per month for the next 12 months, stacked in distance colours,
 * each linking to that month: further down this page if it is there, or else its own page.
 */
export function RaceMonthStrip({ races, hrefs, now = new Date() }: { races: Race[]; hrefs: Record<string, string>; now?: Date }) {
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1));
    const ym = d.toISOString().slice(0, 7);
    const rs = races.filter((r) => r.date?.slice(0, 7) === ym);
    return { ym, label: SHORT[d.getUTCMonth()], year: d.getUTCFullYear(), rs };
  });
  const max = Math.max(1, ...months.map((m) => m.rs.length));
  return (
    <div className="border-t-2 border-ink">
      <p className="eyebrow mt-3 text-accent">The year ahead</p>
      <div className="mt-4 grid h-40 grid-cols-12 items-end gap-1.5 sm:gap-2">
        {months.map((m) => (
          <Link key={m.ym} href={hrefs[m.ym] ?? "#all-races"} aria-label={`${m.label} ${m.year}: ${m.rs.length} races`} className="group flex h-full flex-col justify-end">
            <span className="mb-1 text-center text-xs font-bold tabular-nums text-muted group-hover:text-ink">{m.rs.length || ""}</span>
            <span className="flex flex-col-reverse overflow-hidden transition-[height] duration-700" style={{ height: `${(m.rs.length / max) * 100}%` }}>
              {RACE_KINDS.map((k) => {
                const n = m.rs.filter((r) => raceKind(r) === k.kind).length;
                return n ? <span key={k.kind} className="block w-full opacity-85 transition group-hover:opacity-100" style={{ height: `${(n / m.rs.length) * 100}%`, background: k.colour }} /> : null;
              })}
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-1.5 grid grid-cols-12 gap-1.5 border-t border-ink pt-1.5 sm:gap-2">
        {months.map((m) => (
          <span key={m.ym} className="text-center text-[11px] font-semibold text-muted">{m.label}</span>
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
        {RACE_KINDS.map((k) => (
          <li key={k.kind} className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5" style={{ background: k.colour }} aria-hidden />{k.label}</li>
        ))}
      </ul>
    </div>
  );
}
