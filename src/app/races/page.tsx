import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd, itemList } from "@/components/JsonLd";
import { PlanCover } from "@/components/PlanCover";
import { formatPrice, getProduct } from "@/lib/products";
import { countdown, hasHalf, raceWhen, shortDate, startingSoon, upcomingRaces, type Race } from "@/lib/races";
import { SITE_NAME, abs } from "@/lib/site";

export const revalidate = 21600;

/** The year most of the listed races fall in, for the title. */
const year = () => upcomingRaces().find((r) => r.date)?.date?.slice(0, 4) ?? String(new Date().getFullYear());

export async function generateMetadata(): Promise<Metadata> {
  const n = upcomingRaces().length;
  return {
    title: `UK running races ${year()}: dates, countdowns and when to start training`,
    description: `${n} big UK half marathons, marathons and 10Ks with their dates, a countdown for each, and the Monday to start a 12-week training plan.`,
    alternates: { canonical: "/races" },
  };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function toGo(r: Race) {
  const c = countdown(r);
  if (!c) return "Date to come";
  if (c.days === 0) return "Today";
  return c.days < 14 ? `${c.days} day${c.days === 1 ? "" : "s"}` : `${c.weeks} weeks`;
}

export default function RacesPage() {
  const races = upcomingRaces();
  const soon = startingSoon();
  const plan = getProduct("first-half-marathon-plan")!;
  const halves = races.filter(hasHalf).length;
  // Group by month of race day (or usual month), in date order.
  const groups: { label: string; races: Race[] }[] = [];
  for (const r of races) {
    const label = r.date ? `${MONTHS[Number(r.date.slice(5, 7)) - 1]} ${r.date.slice(0, 4)}` : `Usually ${MONTHS[r.month - 1]}`;
    const g = groups.find((x) => x.label === label);
    if (g) g.races.push(r);
    else groups.push({ label, races: [r] });
  }

  return (
    <>
      <JsonLd data={itemList(races.map((r) => ({ url: abs(`/races/${r.slug}`), name: r.name })))} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            <div>
              <h1 className="display text-4xl sm:text-6xl">UK running races, and when to start training</h1>
              <p className="mt-4 max-w-2xl text-lg text-muted">
                {races.length} big road races coming up, {halves} of them with a half marathon. Each has its own countdown and the Monday to start a 12-week plan, so you reach the start line ready rather than rushed.
              </p>
            </div>
            {soon.length > 0 && (
              <div className="border-t-2 border-ink">
                <p className="eyebrow mt-3 text-accent">Time to start training</p>
                <ul className="mt-2">
                  {soon.slice(0, 4).map((r) => {
                    const c = countdown(r)!;
                    return (
                      <li key={r.slug}>
                        <Link href={`/races/${r.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-3">
                          <span className="min-w-0 font-semibold group-hover:text-accent">{r.name}</span>
                          <span className="whitespace-nowrap text-sm text-muted">Week 1 starts <strong className="text-ink">{shortDate(c.planStart)}</strong></span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        {groups.map((g) => (
          <div key={g.label} className="mb-10">
            <h2 className="display text-2xl sm:text-3xl">{g.label}</h2>
            <ul className="mt-3 border-t-2 border-ink">
              <li className="hidden grid-cols-[9rem_minmax(0,1fr)_7rem_9rem] gap-x-6 border-b border-line py-2 text-xs text-muted md:grid">
                <span>Race day</span><span>Race</span><span className="text-right">To go</span><span className="text-right">12-week plan starts</span>
              </li>
              {g.races.map((r) => {
                const c = countdown(r);
                return (
                  <li key={r.slug}>
                    <Link href={`/races/${r.slug}`} className="group grid gap-x-6 gap-y-0.5 border-b border-line py-3 md:grid-cols-[9rem_minmax(0,1fr)_7rem_9rem] md:items-baseline">
                      <span className="text-sm tabular-nums text-muted">{raceWhen(r)}</span>
                      <span className="min-w-0">
                        <span className="font-semibold group-hover:text-accent">{r.name}</span>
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
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="grid items-center gap-8 bg-zap p-6 sm:p-10 md:grid-cols-[10rem_minmax(0,1fr)]">
          <Link href={`/shop/${plan.slug}`} className="block w-32 sm:w-40"><PlanCover p={plan} sizes="160px" /></Link>
          <div>
            <h2 className="display text-3xl sm:text-4xl">Running your first half?</h2>
            <p className="mt-3 max-w-2xl text-muted">Our 12-week plan takes you from regular 5K runner to half marathon finisher: three runs and one short strength session a week, with race-week and race-morning checklists. Pick your race above, count back 12 weeks, and start.</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href={`/shop/${plan.slug}`} className="btn">Get the plan, {formatPrice(plan.price)}</Link>
              <Link href="/tools/half-marathon-countdown" className="inline-flex items-center gap-2 border-b-4 border-ink pb-1 font-bold hover:border-accent hover:text-accent">Race not listed? Use the countdown <Arrow className="h-3.5 w-3.5" /></Link>
              <Link href="/specialisms/running" className="inline-flex items-center gap-2 border-b-4 border-ink pb-1 font-bold hover:border-accent hover:text-accent">Running coaches <Arrow className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
