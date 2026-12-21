import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { allTownStats, countySlug, townIndexable, ukCounts } from "@/lib/stats";
import { NearMeTown } from "@/components/NearMeTown";
import { CITIES, NATIONS } from "@/lib/taxonomy";

export async function generateMetadata(): Promise<Metadata> {
  const uk = await ukCounts();
  const n = uk.total ? `${uk.total.toLocaleString("en-GB")} ` : "";
  return {
    title: "Find a personal trainer near you: every UK town and county",
    description: `Pick your county, then your town, to compare ${n}independent personal trainers across ${CITIES.length} UK towns and cities for 1-2-1, small group or home training. Free to browse, no sign-up.`,
    alternates: { canonical: "/locations" },
  };
}

export const revalidate = 21600;

export default async function LocationsPage() {
  const stats = await allTownStats();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ name: "Locations", href: "/locations" }]} />
      <h1 className="display mt-5 text-4xl sm:text-6xl">Find a personal trainer near you</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">Pick your county, then choose your town or city.</p>
      <p className="mt-4"><NearMeTown towns={CITIES.filter((c) => townIndexable(stats[c.slug])).map(({ slug, name, lat, lng }) => ({ slug, name, lat, lng }))} label="Or use my location" /></p>

      <nav aria-label="Jump to nation" className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
        {NATIONS.map((n) => (
          <a key={n} href={`#${n.toLowerCase().replace(/\s+/g, "-")}`} className="chip text-sm">{n}</a>
        ))}
      </nav>

      {NATIONS.map((nation) => {
        const places = CITIES.filter((c) => c.nation === nation);
        const counties = [...new Set(places.map((c) => c.county))].sort();
        return (
          <section key={nation} id={nation.toLowerCase().replace(/\s+/g, "-")} className="mt-12 scroll-mt-24">
            <h2 className="display mb-4 text-3xl">{nation}</h2>
            <div className="grid items-start gap-x-8 border-t border-ink sm:grid-cols-2 lg:grid-cols-3">
              {counties.map((county) => {
                const towns = places.filter((c) => c.county === county).sort((a, b) => a.name.localeCompare(b.name));
                return (
                  <details key={county} className="group border-b border-line open:border-accent">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 hover:text-accent [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="block font-semibold">{county}</span>
                        <span className="text-xs text-muted">{towns.length === 1 ? "1 town or city" : `${towns.length} towns and cities`}</span>
                      </span>
                      <span aria-hidden className="shrink-0 text-accent transition group-open:rotate-180">
                        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}><path d="m5 8 5 5 5-5" /></svg>
                      </span>
                    </summary>
                    <ul className="flex flex-col pb-3 pl-4">
                      {towns.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/locations/${c.slug}`} className="flex items-center justify-between border-t border-line py-2 text-sm font-medium hover:text-accent">
                            {c.name}
                            <span className="text-xs tabular-nums text-muted">{stats[c.slug]?.total || ""}</span>
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link href={`/counties/${countySlug(county)}`} className="flex items-center justify-between border-t border-accent py-2 text-sm font-semibold text-accent hover:text-ink">
                          All of {county}
                        </Link>
                      </li>
                    </ul>
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}

      <p className="mt-12 text-sm text-muted">
        Can’t see your town? <Link href="/trainers" className="text-accent underline">Search by postcode</Link> to find trainers within a few miles, or{" "}
        <Link href="/online" className="text-accent underline">train online</Link>.
      </p>
    </div>
  );
}
