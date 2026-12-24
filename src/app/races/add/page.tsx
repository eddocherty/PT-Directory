import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RaceForm } from "@/components/RaceForm";
import { upcomingRaces } from "@/lib/races";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "List your race for free: UK running events",
  description: "Organise a running race in the UK? List it on LocalPT for free. Send the date, distances and entry page, and we’ll check it and add it to our race finder.",
  alternates: { canonical: "/races/add" },
};

export default function AddRacePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "List your race", href: "/races/add" }]} />
      <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <h1 className="display text-4xl sm:text-6xl">List your race for free</h1>
          <p className="mt-4 text-lg text-muted">
            {SITE_NAME} lists {upcomingRaces().length} UK races, each with its own page. Send us yours and we’ll add it.
          </p>
          <ul className="mt-6 border-t-2 border-ink">
            {[
              "A page for your race with the date, a countdown and a link to your entry page",
              "A place in the lists for its distance, county and month",
              "Shown to people looking for a running coach or trainer near the start",
              "No cost, and no account to set up",
            ].map((t) => <li key={t} className="border-b border-line py-3">{t}</li>)}
          </ul>
          <p className="mt-6 text-sm text-muted">
            We check every date against the organiser’s own page before it goes up. Is something wrong with a race we already list? Tell us in the same form, or <Link href="/races" className="underline underline-offset-2 hover:text-accent">see the race list</Link>.
          </p>
        </div>
        <div className="bg-soft p-6 sm:p-8"><RaceForm /></div>
      </div>
    </div>
  );
}
