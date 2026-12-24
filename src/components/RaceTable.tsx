import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { countdown, hasHalf, raceWhen, shortDate, type Race } from "@/lib/races";
import { raceColour } from "@/lib/raceColours";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function toGo(r: Race) {
  const c = countdown(r);
  if (!c) return "Date to come";
  if (c.days === 0) return "Today";
  return c.days < 14 ? `${c.days} day${c.days === 1 ? "" : "s"}` : `${c.weeks} weeks`;
}

/** Every race grouped by month, as a ruled timetable: race day, race, time to go, and the Monday a 12-week plan starts. */
export function RaceTable({ races }: { races: Race[] }) {
  const groups: { label: string; id?: string; races: Race[] }[] = [];
  for (const r of races) {
    const label = r.date ? `${MONTHS[Number(r.date.slice(5, 7)) - 1]} ${r.date.slice(0, 4)}` : `Usually ${MONTHS[r.month - 1]}`;
    const g = groups.find((x) => x.label === label);
    if (g) g.races.push(r);
    else groups.push({ label, id: r.date ? `m-${r.date.slice(0, 7)}` : undefined, races: [r] });
  }
  return (
    <>
        {groups.map((g) => (
        <div key={g.label} id={g.id} className="mb-10 scroll-mt-24">
          <h2 className="display text-2xl sm:text-3xl">{g.label}</h2>
          <ul className="mt-3 border-t-2 border-ink">
            <li className="hidden grid-cols-[9rem_minmax(0,1fr)_7rem_9rem] gap-x-6 border-b border-line py-2 text-xs text-muted md:grid">
              <span>Race day</span><span>Race</span><span className="text-right">To go</span><span className="text-right">12-week plan starts</span>
            </li>
            {g.races.map((r) => {
              const c = countdown(r);
              return (
                <li key={`${r.slug}-${r.date}`}>
                  <Link href={`/races/${r.slug}`} className="group grid gap-x-6 gap-y-0.5 border-b border-line py-3 md:grid-cols-[9rem_minmax(0,1fr)_7rem_9rem] md:items-baseline">
                    <span className="text-sm tabular-nums text-muted">{raceWhen(r)}</span>
                    <span className="min-w-0">
                      <span className="font-semibold group-hover:text-accent"><span className="mr-2 inline-block h-2.5 w-2.5 translate-y-[-1px] transition-transform group-hover:scale-125" style={{ background: raceColour(r) }} aria-hidden />{r.name}</span>
                      <span className="block text-sm text-muted">{r.distances.join(", ")} · {r.place}</span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums md:text-right">{toGo(r)}<span className="md:hidden"> to go</span></span>
                    <span className="text-sm tabular-nums text-muted md:text-right">
                      {c && hasHalf(r) ? <><span className="md:hidden">Plan starts </span>{shortDate(c.planStart)}</> : <span className="hidden md:inline">–</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <p className="max-w-2xl text-xs text-muted">
        Dates are taken from each race’s own website or entry page. Always check the official site before you enter, as places sell out and dates can change. {SITE_NAME} isn’t connected to any of these events.
      </p>
    </>
  );
}
