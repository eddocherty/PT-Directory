import Link from "next/link";
import { CITIES, type City } from "@/lib/taxonomy";
import { milesBetween } from "@/lib/geocode";
import { raceWhen, type Race } from "@/lib/races";

/**
 * Real UK races laid out like a timetable (when, what, where), each linking to its own countdown page,
 * which links on to the organiser's site.
 * Used on the running specialism pages and on town pages, so people training for a race can find a coach
 * and the races themselves get a useful link.
 */
export function RaceRows({ races, from }: { races: Race[]; from?: City }) {
  return (
    <ul className="mt-4 border-t border-line">
      {races.map((r) => {
        const town = CITIES.find((c) => c.slug === r.town);
        const d = from && town ? Math.round(milesBetween(from, town)) : undefined;
        return (
          <li key={`${r.slug}-${r.date}`}>
            <Link
              href={`/races/${r.slug}`}
              className="grid items-baseline gap-x-6 gap-y-0.5 border-b border-line py-3 text-sm hover:border-accent sm:grid-cols-[8.5rem_1fr_auto] [&:hover_.name]:text-accent"
            >
              <span className="tabular-nums text-xs text-muted sm:text-sm">{raceWhen(r)}</span>
              <span className="min-w-0">
                <span className="name font-semibold">{r.name}</span>
                <span className="block text-muted">
                  {r.distances.join(", ")} · {r.place}
                  {d != null && d > 0 && <> · {d} {d === 1 ? "mile" : "miles"} away</>}
                </span>
              </span>
              <span className="whitespace-nowrap text-xs font-semibold text-accent">Countdown and training →</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function RaceSection({ id = "races", eyebrow, title, intro, races, from }: {
  id?: string; eyebrow: string; title: string; intro: React.ReactNode; races: Race[]; from?: City;
}) {
  if (!races.length) return null;
  return (
    <section id={id} className="border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <p className="eyebrow text-accent">{eyebrow}</p>
        <h2 className="display mt-3 text-2xl">{title}</h2>
        <div className="mt-3 max-w-2xl text-sm text-muted">{intro}</div>
        <div className="max-w-3xl">
          <RaceRows races={races} from={from} />
        </div>
        <p className="mt-4 max-w-2xl text-xs text-muted">
          Dates are taken from each race’s own website or entry page. Always check the official site before you enter,
          as places sell out and dates can change. LocalPT isn’t connected to any of these events.
        </p>
      </div>
    </section>
  );
}
