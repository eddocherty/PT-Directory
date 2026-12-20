import type { Metadata } from "next";
import Link from "next/link";
import { LinkList } from "@/components/LinkList";
import { CITIES } from "@/lib/taxonomy";

/**
 * The site-wide "page not found" page. Next.js serves it with a 404 status (so Google drops the dead URL), and
 * instead of a dead end it gives people, and crawlers, a search box and the main ways into the directory.
 */
export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const SPECIALISMS = [
  { href: "/specialisms/pilates", label: "Pilates instructors" },
  { href: "/specialisms/reformer-pilates", label: "Reformer Pilates" },
  { href: "/specialisms/strength", label: "Strength coaches" },
  { href: "/specialisms/weight-loss", label: "Weight loss trainers" },
  { href: "/specialisms/running", label: "Running coaches" },
  { href: "/specialisms/pre-post-natal", label: "Pre and postnatal trainers" },
  { href: "/online", label: "Online personal trainers" },
  { href: "/specialisms", label: "Every specialism" },
];

const MORE = [
  { href: "/articles", label: "Articles" },
  { href: "/races", label: "UK races" },
  { href: "/tools", label: "Free fitness calculators" },
  { href: "/shop", label: "Training plans" },
];

export default function NotFound() {
  const towns = CITIES.filter((c) => c.popular)
    .slice(0, 18)
    .map((c) => ({ href: `/locations/${c.slug}`, label: c.name }));
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <p className="eyebrow text-accent">Error 404</p>
          <h1 className="display mt-3 max-w-3xl text-4xl sm:text-6xl">That page isn’t here.</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            It may have moved, or a trainer may have asked us to take their listing down. Try your town instead: we list independent
            personal trainers, Pilates instructors and small studios across the UK.
          </p>
          <form action="/trainers" method="get" className="mt-8 flex max-w-xl flex-wrap items-end gap-4">
            <label className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Town or postcode</span>
              <input
                name="location"
                type="text"
                required
                autoComplete="postal-code"
                placeholder="e.g. Leeds or BS1"
                className="mt-1 w-full border-b-2 border-ink bg-transparent py-2 text-lg outline-none focus:border-accent"
              />
            </label>
            <button type="submit" className="btn">Find trainers</button>
          </form>
          <p className="mt-6 text-sm">
            <Link href="/" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Go to the home page</Link>
            <span className="text-muted"> or </span>
            <Link href="/locations" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">browse every town</Link>
          </p>
        </div>
      </section>
      <section className="bg-paper">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-14">
          <LinkList title="Popular towns and cities" items={towns} />
          <LinkList title="By specialism" items={SPECIALISMS} />
          <LinkList title="More from LocalPT" items={MORE} />
        </div>
      </section>
    </>
  );
}
