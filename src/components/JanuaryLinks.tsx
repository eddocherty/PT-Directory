import Link from "next/link";
import { Arrow } from "./Arrow";
import { januaryGroups, januaryIndexable, januarySeason, januaryYear } from "@/lib/january";
import { allTownStats, type TownStats } from "@/lib/stats";
import { CITIES, type City } from "@/lib/taxonomy";
import { topicLower } from "@/lib/topics";

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

/** One row on a town page, straight under the trainers, to that town's January page. Only shows from mid-December to January. */
export function JanuaryTown({ city, s }: { city: City; s: TownStats }) {
  const groups = januaryGroups(s);
  if (!januarySeason() || !januaryIndexable(s)) return null;
  return (
    <Link href={`/locations/${city.slug}/january-fitness`} className="group mt-10 flex items-baseline justify-between gap-6 border-y-2 border-ink py-5 hover:text-accent">
      <span className="min-w-0">
        <span className="display block text-xl sm:text-2xl">Starting in January {januaryYear()}?</span>
        <span className="mt-1 block text-sm text-muted">
          {list(groups.slice(0, 3).map((g) => `${g.count.toLocaleString("en-GB")} ${topicLower(g.topic.people)}`))} around {city.name}, plus free parkruns nearby.
        </span>
      </span>
      <Arrow className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" />
    </Link>
  );
}

/**
 * The biggest towns' January pages, linked from the Christmas and New Year pages. Those are the site's most visited pages
 * in December, and they go quiet in the first week of January just as people start looking for these.
 */
export async function JanuaryTowns({ limit = 24 }: { limit?: number }) {
  if (!januarySeason()) return null;
  const stats = await allTownStats();
  const towns = CITIES.filter((c) => januaryIndexable(stats[c.slug]))
    // By trainers of their own: by total, commuter towns that share London's trainers would fill the list.
    .sort((a, b) => stats[b.slug].own - stats[a.slug].own)
    .slice(0, limit)
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!towns.length) return null;
  const y = januaryYear();
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <p className="eyebrow text-accent">Next up, January {y}</p>
        <h2 className="display mt-3 text-3xl sm:text-4xl">Get fit near you in the new year</h2>
        <p className="mt-4 max-w-2xl text-muted">
          One page per town with the trainers who work with beginners, Pilates classes, bootcamps, parkruns and January races nearby.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 border-t border-ink sm:grid-cols-3 lg:grid-cols-4">
          {towns.map((c) => (
            <li key={c.slug}>
              <Link href={`/locations/${c.slug}/january-fitness`} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-sm font-medium hover:border-accent hover:text-accent">
                {c.name}
                <span className="text-xs tabular-nums text-muted">{stats[c.slug].total.toLocaleString("en-GB")}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/january-fitness" className="btn mt-8">Every town</Link>
      </div>
    </section>
  );
}
