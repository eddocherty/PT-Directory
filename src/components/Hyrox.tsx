import Link from "next/link";
import { Arrow } from "./Arrow";
import { hyroxEvents } from "@/lib/hyrox";

/** A band on the races page that points to /hyrox while there is a UK event still to come. */
export function HyroxPromo() {
  const events = hyroxEvents();
  if (!events.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pb-14">
      <div className="grid gap-x-12 gap-y-6 border-t-4 border-ink pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <p className="eyebrow text-accent">Not just running</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">HYROX in the UK</h2>
          <p className="mt-3 max-w-xl text-muted">Eight 1 km runs with a workout station after each one. See the dates, what every station asks of you, and trainers who can get you ready.</p>
          <Link href="/hyrox" className="btn mt-5">HYROX dates, stations and coaches</Link>
        </div>
        <ul className="border-t border-line lg:border-t-0">
          {events.map((e) => (
            <li key={e.slug}>
              <Link href={`/hyrox#${e.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-3 hover:text-accent">
                <span className="font-semibold">{e.city}</span>
                <span className="flex shrink-0 items-center gap-2 text-sm tabular-nums text-muted">{e.when} <Arrow className="h-3 w-3" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
