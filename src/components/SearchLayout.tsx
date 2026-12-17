import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { FilterDrawer } from "./FilterDrawer";
import { FilterForm } from "./FilterForm";
import { Results } from "./Results";
import { RADII } from "@/lib/taxonomy";
import type { RawParams } from "@/lib/filters";
import type { SearchFilters, TrainerSummary } from "@/lib/trainers";
import { ukDate } from "@/lib/site";

const KEEP_OUT = new Set(["location", "radius", "page"]);

export function SearchLayout({
  eyebrow, crumbs, title, subtitle, intro, aboutTitle, after, footer, filters, action, hideLocation, trainers, total, params, origin, updated,
}: {
  eyebrow?: string; crumbs?: Crumb[]; title: string;
  /**
   * Descriptive copy for the page. Kept out of the header so the title and search sit alone at the top,
   * and shown in a short "About" section under the results instead (it still helps the page in search engines).
   */
  subtitle: string;
  /** Extra copy for the About section, such as what a specialism involves. */
  intro?: React.ReactNode;
  /** Heading for the About section. Defaults to "Good to know". */
  aboutTitle?: string;
  /** Shown straight under the results, such as trainers just outside the radius. */
  after?: React.ReactNode;
  /** Sections after the results, such as links to nearby towns. */
  footer?: React.ReactNode; filters: SearchFilters & { location?: string };
  action: string; hideLocation?: boolean; trainers: TrainerSummary[]; total: number; params: RawParams;
  /** Place the results are measured from. When set, results are sorted nearest first. */
  origin?: string;
  /** When the listing was last read from the directory, shown under the title ("Listings updated 17 December 2026"). */
  updated?: Date;
}) {
  const active = (filters.styles?.length ?? 0) + (filters.goals?.length ?? 0) + (filters.sports?.length ?? 0) +
    (filters.online ? 1 : 0) + (filters.homeVisits ? 1 : 0) + (filters.gender ? 1 : 0) + (filters.q ? 1 : 0);
  const form = <FilterForm action={action} values={filters} hideLocation={hideLocation} />;
  return (
    <>
      <section className="border-b border-line bg-soft text-ink">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
          {crumbs && <Breadcrumbs items={crumbs} className="mb-4" />}
          {eyebrow && <p className="eyebrow text-accent">{eyebrow}</p>}
          <h1 className={`display text-3xl sm:text-5xl ${eyebrow ? "mt-3" : ""}`}>{title}</h1>
          {updated && (
            <p className="mt-2 text-sm text-muted">
              Listings updated <time dateTime={updated.toISOString()}>{ukDate(updated)}</time>
            </p>
          )}

          {/* Quick where + how far bar, keeps any other filters already chosen */}
          <form action={action} className="mt-6 flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
            {Object.entries(params).flatMap(([k, v]) =>
              KEEP_OUT.has(k) ? [] : (Array.isArray(v) ? v : v ? [v] : []).map((item, i) => (
                <input key={`${k}-${i}`} type="hidden" name={k} value={item} />
              )),
            )}
            {!hideLocation && (
              <input
                name="location"
                defaultValue={filters.location}
                placeholder="Your postcode or town"
                aria-label="Your postcode or town"
                className="flex-1 border-b-2 border-ink bg-transparent py-2 text-lg outline-none placeholder:text-muted/70 focus:border-accent"
              />
            )}
            <div className="flex items-end gap-6">
              <select name="radius" defaultValue={String(filters.radius ?? 25)} className="flex-1 border-b-2 border-ink bg-transparent py-2 text-lg outline-none focus:border-accent sm:w-auto" aria-label="Distance">
                {RADII.map((r) => <option key={r} value={r}>Within {r} miles</option>)}
              </select>
              <button type="submit" className="btn shrink-0">{hideLocation ? "Update" : "Search"}</button>
            </div>
          </form>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:py-8 lg:grid-cols-[280px_1fr] lg:gap-10">
        <aside>
          <div className="lg:hidden"><FilterDrawer active={active}>{form}</FilterDrawer></div>
          <div className="hidden lg:sticky lg:top-24 lg:block">
            <p className="eyebrow pb-3">Filter results</p>
            {form}
          </div>
        </aside>
        <section>
          <Results
            trainers={trainers}
            total={total}
            filters={filters}
            params={params}
            basePath={action}
            origin={origin}
          />
          {after}
        </section>
      </div>
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="display text-2xl">{aboutTitle ?? "Good to know"}</h2>
          <div className="mt-3 max-w-2xl text-muted [&>p+p]:mt-3">
            <p>{subtitle}</p>
            {intro}
          </div>
        </div>
      </section>
      {footer}
    </>
  );
}
