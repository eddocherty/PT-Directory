import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { januaryIndexable, januaryYear } from "@/lib/january";
import { festiveOver } from "@/lib/festive-parkruns";
import { festiveRaces } from "@/lib/races";
import { allTownStats } from "@/lib/stats";
import { seoTitle } from "@/lib/site";
import { CITIES, NATIONS } from "@/lib/taxonomy";

export const revalidate = 21600;

export async function generateMetadata(): Promise<Metadata> {
  const y = januaryYear();
  return {
    title: seoTitle(`Get fit in January ${y}: PTs, Pilates and parkruns near you`),
    description: `Getting fit in January ${y}? Pick your town to see the local personal trainers who work with beginners, Pilates instructors, bootcamps, parkruns and races near you. Free to browse.`,
    alternates: { canonical: "/january-fitness" },
  };
}

export default async function JanuaryFitnessPage() {
  const y = januaryYear();
  const stats = await allTownStats();
  const towns = CITIES.filter((c) => januaryIndexable(stats[c.slug]));
  const newYearPast = festiveOver();
  const races = festiveRaces().filter((r) => r.date === `${y}-01-01`).length;

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:py-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <Breadcrumbs items={[{ name: "Locations", href: "/locations" }, { name: `January ${y}`, href: "/january-fitness" }]} />
            <p className="eyebrow mt-6 text-accent">New year, near you</p>
            <h1 className="display mt-3 text-4xl sm:text-6xl">January fitness near you</h1>
            <p className="mt-5 max-w-2xl text-lg text-muted">
              Pick your town for one page with everything local to start {y} with: trainers who work with beginners, weight loss specialists,
              Pilates instructors and outdoor bootcamps, plus the free parkruns and January races nearby.
            </p>
            <nav aria-label="Jump to nation" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <span className="text-muted">Jump to:</span>
              {NATIONS.map((n) => {
                const c = towns.filter((t) => t.nation === n).length;
                return c ? (
                  <a key={n} href={`#${n.toLowerCase().replace(/\s+/g, "-")}`} className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">
                    {n} <span className="font-normal text-muted">{c}</span>
                  </a>
                ) : null;
              })}
            </nav>
          </div>
          <figure>
            <div className="relative aspect-[16/10] overflow-hidden bg-soft">
              <Image src="/articles/starting-with-a-personal-trainer-in-january.jpg" alt="Two people training with battle ropes in a gym" fill priority sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-xs text-muted">
              Photo: <a href="https://unsplash.com/photos/two-person-inside-gym-exercising-buWcS7G1_28" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">Meghan Holmes on Unsplash</a>
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        {NATIONS.map((nation) => {
          const list = towns.filter((t) => t.nation === nation).sort((a, b) => a.name.localeCompare(b.name));
          if (!list.length) return null;
          return (
            <section key={nation} id={nation.toLowerCase().replace(/\s+/g, "-")} className="mb-12 scroll-mt-24">
              <h2 className="display mb-4 text-3xl">{nation}</h2>
              <ul className="grid gap-x-8 border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
                {list.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/locations/${c.slug}/january-fitness`} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-sm font-medium hover:border-accent hover:text-accent">
                      {c.name}
                      <span className="text-xs tabular-nums text-muted">{stats[c.slug]?.total || ""}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <p className="max-w-3xl text-sm text-muted">Numbers are the independent trainers we list for each town: everyone within 10 miles, plus those further out who have it as their nearest town.</p>
      </div>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-3">
          <div>
            <h2 className="display text-2xl">Not near a town?</h2>
            <p className="mt-3 text-muted">Plenty of trainers coach online, with a plan and video check-ins wherever you live.</p>
            <Link href="/online" className="btn mt-5">Online coaches</Link>
          </div>
          {newYearPast ? (
            <div>
              <h2 className="display text-2xl">Pick a race to aim for</h2>
              <p className="mt-3 text-muted">A date in the diary makes it easier to keep going. Every race has a countdown and the day to start training.</p>
              <div className="mt-5 flex flex-col gap-2 text-sm">
                <Link href="/races" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">UK races by month and place</Link>
                <Link href="/races/5k-races" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">5K races for a first go</Link>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="display text-2xl">Start on New Year’s Day</h2>
              <p className="mt-3 text-muted">
                Free parkruns on the morning of 1 January{races ? `, and ${races} races to enter` : ""}.
              </p>
              <div className="mt-5 flex flex-col gap-2 text-sm">
                <Link href="/new-years-day-parkruns" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">New Year’s Day parkruns</Link>
                <Link href="/new-years-day-races" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">New Year’s Eve and New Year’s Day races</Link>
              </div>
            </div>
          )}
          <div>
            <h2 className="display text-2xl">Before you book</h2>
            <p className="mt-3 text-muted">What to ask, what a first session is like, and how to make it stick past the second week.</p>
            <Link href="/articles/starting-with-a-personal-trainer-in-january" className="btn-dark mt-5">Starting in January</Link>
          </div>
        </div>
      </section>
    </>
  );
}
