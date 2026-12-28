import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs } from "@/components/Faqs";
import { JsonLd, itemList } from "@/components/JsonLd";
import { StudioRows } from "@/components/StudioRows";
import { abs } from "@/lib/site";
import { nearestTown, townFor } from "@/lib/stats";
import { STUDIO_FAQS } from "@/lib/studio-copy";
import { allStudios, studioTowns } from "@/lib/studios";

export const revalidate = 21600;

const num = (n: number) => n.toLocaleString("en-GB");
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

export async function generateMetadata(): Promise<Metadata> {
  const n = (await allStudios()).length;
  return {
    title: `Personal training studios near me: ${num(n)} UK private gyms`,
    description: `Find a personal training studio or private gym near you. ${num(n)} across the UK, by town, with what each one offers. Train by appointment with a coach. Free to browse.`,
    alternates: { canonical: "/personal-training-studios" },
  };
}

export default async function StudiosPage() {
  const [studios, towns] = await Promise.all([allStudios(), studioTowns()]);
  const byName = [...towns].sort((a, b) => a.city.name.localeCompare(b.city.name));
  const biggest = [...towns].sort((a, b) => b.own - a.own).slice(0, 3);
  // Studios whose own town has no page of its own are listed here, so every one is a click from this page.
  const paged = new Set(towns.map((t) => t.city.slug));
  const rest = studios.filter((s) => s.point && !paged.has((townFor(s.city) ?? nearestTown(s.point).city).slug));

  const faqs = [
    ...(biggest.length === 3
      ? [{
          q: "How do I find a personal training studio near me?",
          a: `Pick your town on this page. LocalPT lists ${num(studios.length)} personal training studios and private gyms in the UK, with the most around ${list(biggest.map((t) => `${t.city.name} (${t.own})`))}. Each listing links to the studio's own website, where you can ask about times and prices.`,
        }]
      : []),
    ...STUDIO_FAQS,
    {
      q: "Are Pilates studios included?",
      a: "No. Pilates and reformer studios have their own pages on LocalPT, because most run timetabled classes rather than personal training.",
    },
  ];

  return (
    <>
      <JsonLd data={itemList(byName.map((t) => ({ url: abs(`/locations/${t.city.slug}/personal-training-studios`), name: `Personal training studios in ${t.city.name}` })))} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Trainers", href: "/trainers" }, { name: "Personal training studios", href: "/personal-training-studios" }]} />
          <h1 className="display mt-6 text-4xl [overflow-wrap:anywhere] sm:text-6xl">Personal training studios near you</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            {num(studios.length)} independent studios and private gyms across the UK, where you book a time and a coach is there to train you.
          </p>
        </div>
      </section>

      {byName.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="display text-3xl sm:text-4xl">Pick your town</h2>
          <p className="mt-3 max-w-2xl text-muted">Towns with at least three studios of their own. The number is how many are within reach.</p>
          <ul className="mt-6 grid gap-x-8 border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
            {byName.map((t) => (
              <li key={t.city.slug}>
                <Link href={`/locations/${t.city.slug}/personal-training-studios`} className="flex items-baseline justify-between gap-4 border-b border-line py-3 hover:border-accent hover:text-accent">
                  <span className="min-w-0 font-semibold">{t.city.name}</span>
                  <span className="shrink-0 tabular-nums text-muted">{t.coaches.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {rest.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <h2 className="display mb-6 text-3xl sm:text-4xl">Studios everywhere else</h2>
            <StudioRows studios={rest} where={(s) => s.city ?? "UK"} />
          </div>
        </section>
      )}

      <p className="mx-auto max-w-7xl px-4 pb-10">
        After classes on a mat or a machine instead? See{" "}
        <Link href="/specialisms/reformer-pilates" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">reformer Pilates studios</Link> and{" "}
        <Link href="/specialisms/pilates" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Pilates instructors</Link>.
      </p>

      <Faqs title="Personal training studios: quick answers" faqs={faqs} />
    </>
  );
}
