import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JanuaryTowns } from "@/components/JanuaryLinks";
import { JsonLd } from "@/components/JsonLd";
import { RacesNearMe } from "@/components/RacesNearMe";
import { FESTIVE_DAYS, festiveRaces, festiveRacesOver, raceWhen, type Race } from "@/lib/races";
import { abs, SITE_NAME } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";

export const revalidate = 21600;

const townOf = (r: Race) => CITIES.find((c) => c.slug === r.town);

export async function generateMetadata(): Promise<Metadata> {
  const n = festiveRaces().filter((r) => r.date === "2026-12-26").length;
  return {
    title: `Boxing Day races 2026: the ${n} UK runs on 26 December`,
    description: `${n} UK races on Boxing Day 2026, from Santa-hat 5Ks to fell races, each linked to the organiser's own site, plus the New Year's Eve and New Year's Day races still to come.`,
    alternates: { canonical: "/boxing-day-races" },
    openGraph: { title: `Boxing Day and New Year's Day races | ${SITE_NAME}`, url: "/boxing-day-races", images: [{ url: "/articles/christmas-gifts-for-people-who-train.jpg", width: 1800, height: 1125 }] },
  };
}

const anchor = (date: string) => `day-${date}`;

export default function BoxingDayRacesPage() {
  const all = festiveRaces();
  const over = festiveRacesOver();
  const days = FESTIVE_DAYS.map((d) => ({ ...d, races: all.filter((r) => r.date === d.date) })).filter((d) => d.races.length);
  const count = (date: string) => all.filter((r) => r.date === date).length;
  const nearMe = all.flatMap((r) => {
    const t = townOf(r);
    return t ? [{ slug: r.slug, name: r.name, when: raceWhen(r), distances: r.distances.join(", "), lat: t.lat, lng: t.lng }] : [];
  });

  const faqs = [
    {
      q: "Are there any races on Boxing Day 2026?",
      a: `Yes. Boxing Day 2026 is a Saturday, and we have checked ${count("2026-12-26")} UK races that day on their organisers' own sites, from the 94th Chris Carter races in Brighton's Preston Park to Stockport Harriers' 5K and the Two Turtle Doves fell race in Sheffield. Many are club races with entry on the day, so read each race's own page for start times and how to enter.`,
    },
    {
      q: "Are there races on New Year's Day 2027?",
      a: `Yes. New Year's Day 2027 is a Friday. We list ${count("2027-01-01")} races that day, including the Serpentine New Year's Day 10K in Hyde Park, the Wymondham and Cleethorpes 10Ks and the Knacker Cracker up Box Hill. Popular ones sell out, so enter early.`,
    },
    {
      q: "Is there a midnight run on New Year's Eve?",
      a: "Yes. The New Year's Eve Midnight Run in The Quarry, Shrewsbury starts just before midnight on Thursday 31 December 2026, with 2.5K, 5K and 10K options, and the HogmanHoway 5K runs through Newcastle at 7.30pm the same evening.",
    },
    {
      q: "Is parkrun on Boxing Day?",
      a: "Boxing Day 2026 is a Saturday, so it is a normal parkrun morning. Some events also put on extra runs on Christmas Day and New Year's Day: see our list of every parkrun on those days.",
    },
    {
      q: "How do I get ready for a festive race?",
      a: "With about a week to go, keep runs short and easy, sleep well and don't try anything new on the day. Check the start time and parking on the race's own page, as Boxing Day and New Year's Day transport is limited. If you want a plan for a spring race afterwards, a local running coach can help.",
    },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: all.map((r, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "SportsEvent",
              name: r.name,
              startDate: r.date,
              eventStatus: "https://schema.org/EventScheduled",
              eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
              sport: "Running",
              url: abs(`/races/${r.slug}`),
              location: { "@type": "Place", name: r.place, address: { "@type": "PostalAddress", addressLocality: r.place, addressCountry: "GB" } },
            },
          })),
        }}
      />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "Boxing Day and New Year races", href: "/boxing-day-races" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <p className="eyebrow text-accent">26 December 2026 to 1 January 2027</p>
              <h1 className="display mt-3 text-4xl sm:text-6xl">Boxing Day and New Year’s Day races</h1>
              <p className="mt-5 max-w-2xl text-lg text-muted">
                {all.length} UK races to run off the turkey or start the year on your feet: club 5Ks, seafront pudding runs, a midnight 10K and a few properly muddy fell races.
                We checked every date on the organiser’s own site, and each one links to the trainers we list nearby.
              </p>
              {!over && (
                <p className="mt-4 max-w-2xl border-l-4 border-accent pl-4 text-sm">
                  Looking for the next one? <Link href="/new-years-day-races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">New Year’s Eve and New Year’s Day races, and which still have places</Link>.
                </p>
              )}
              {over && (
                <p className="mt-4 max-w-2xl border-l-4 border-accent pl-4 text-sm">
                  These were the 2026 to 2027 festive races. For what’s coming up next, <Link href="/races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">see every UK race we list</Link>.
                </p>
              )}
              <dl className="mt-8 grid max-w-2xl grid-cols-3 border-t-2 border-ink">
                {FESTIVE_DAYS.map((d) => (
                  <div key={d.date} className="flex flex-col justify-between border-r border-line py-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-4">
                    <dt className="text-sm font-semibold">
                      <a href={`#${anchor(d.date)}`} className="hover:text-accent">{d.name}</a>
                      <span className="block text-xs font-normal text-muted">{d.short}</span>
                    </dt>
                    <dd className="display mt-2 text-4xl tabular-nums sm:text-5xl">{count(d.date)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <figure>
                <div className="relative aspect-[16/10] overflow-hidden bg-soft">
                  <Image src="/articles/christmas-gifts-for-people-who-train.jpg" alt="A runner dressed as Father Christmas, mid-stride in a city road race" fill priority sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="mt-2 text-xs text-muted">
                  Photo: <a href="https://unsplash.com/photos/man-in-santa-costume-running-a-race-27To-SUJKGY" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">Jim Luo on Unsplash</a>
                </figcaption>
              </figure>
              <div className="mt-6">
                <RacesNearMe races={nearMe} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        {days.map((d) => (
          <div key={d.date} id={anchor(d.date)} className="mb-14 scroll-mt-24">
            <p className="eyebrow text-accent">{d.short}</p>
            <h2 className="display mt-2 text-3xl">{d.name}</h2>
            <ul className="mt-4 max-w-4xl border-t-2 border-ink">
              {d.races.map((r) => {
                const t = townOf(r);
                return (
                  <li key={r.slug} className="grid gap-x-6 gap-y-1 border-b border-line py-4 text-sm sm:grid-cols-[1fr_auto]">
                    <div className="min-w-0">
                      <Link href={`/races/${r.slug}`} className="text-base font-semibold hover:text-accent">{r.name}</Link>
                      <span className="block text-muted">{r.distances.join(", ")} · {r.place}</span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 sm:justify-end">
                      <a href={r.url} rel="noopener" target="_blank" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Race website</a>
                      {t && (
                        <Link href={`/locations/${t.slug}`} className="text-muted underline decoration-line underline-offset-4 hover:text-accent">Trainers near {t.name}</Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <p className="max-w-3xl text-sm text-muted">
          Dates and details were read from each race’s own website or entry page on 16 December 2026. Some sell out and some take entries on the day,
          and bad weather can cancel a race at short notice, so check the race website before you travel. LocalPT isn’t connected to any of these events.
        </p>
      </section>

      <JanuaryTowns />

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-accent">After the race</p>
            <h2 className="display mt-3 text-3xl sm:text-4xl">Make it more than one run a year</h2>
            <p className="mt-4 max-w-xl text-muted">
              A Boxing Day 5K is a great way to find out where your fitness is. If you want a spring 10K or half marathon next, a local running coach or
              personal trainer can build the plan around you. Every race above links to the trainers we list nearby.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/specialisms/running" className="btn">Find a running coach</Link>
              <Link href="/january-fitness" className="btn-dark">January fitness near you</Link>
            </div>
            <p className="mt-6 text-sm text-muted">
              Prefer a free 5K? <Link href="/christmas-parkruns" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">Every parkrun on Christmas Day and New Year’s Day</Link>, or <Link href="/races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">UK races for 2027</Link>.
            </p>
          </div>
          <div>
            <h2 className="display text-2xl">Festive race questions</h2>
            <dl className="mt-4 border-t border-line">
              {faqs.map((f) => (
                <div key={f.q} className="border-b border-line py-4">
                  <dt className="font-semibold">{f.q}</dt>
                  <dd className="mt-1.5 text-muted">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
