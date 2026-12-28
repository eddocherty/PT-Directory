import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JanuaryTowns } from "@/components/JanuaryLinks";
import { JsonLd } from "@/components/JsonLd";
import { RacesNearMe } from "@/components/RacesNearMe";
import { festiveCounts } from "@/lib/festive-parkruns";
import { NEW_YEAR_CHECKED, NEW_YEAR_STATUS, PLACES_LABEL } from "@/lib/new-year-races";
import { FESTIVE_DAYS, festiveRaces, festiveRacesOver, raceWhen, upcomingRaces, type Race } from "@/lib/races";
import { abs, SITE_NAME } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";

export const revalidate = 21600;

const PATH = "/new-years-day-races";
const NYE = "2026-12-31";
const NYD = "2027-01-01";
const WEEKEND = ["2027-01-02", "2027-01-03"];

const townOf = (r: Race) => CITIES.find((c) => c.slug === r.town);
const on = (date: string) => festiveRaces().filter((r) => r.date === date);
const isOpen = (r: Race) => NEW_YEAR_STATUS[r.slug]?.places === "open";
const checkedLabel = new Date(`${NEW_YEAR_CHECKED}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" });
const list = (names: string[]) => new Intl.ListFormat("en-GB", { type: "conjunction" }).format(names);

export async function generateMetadata(): Promise<Metadata> {
  const eve = on(NYE).length;
  const day = on(NYD).length;
  const open = [...on(NYE), ...on(NYD)].filter(isOpen).length;
  return {
    title: "New Year's Day races 2027 near me, plus New Year's Eve runs",
    description: `${day} UK races on Friday 1 January 2027 and ${eve} on New Year's Eve, from a midnight 5K to a Hyde Park 10K. ${open} still had places on ${checkedLabel}. See start times, what's full and what's near you.`,
    alternates: { canonical: PATH },
    openGraph: { title: `New Year's Eve and New Year's Day races 2027 | ${SITE_NAME}`, url: PATH, images: [{ url: "/photos/race-crowd.jpg" }] },
  };
}

function RaceRow({ r }: { r: Race }) {
  const t = townOf(r);
  const s = NEW_YEAR_STATUS[r.slug];
  return (
    <li className="grid gap-x-6 gap-y-1 border-b border-line py-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <Link href={`/races/${r.slug}`} className="text-base font-semibold hover:text-accent">{r.name}</Link>
        <span className="block text-muted">{r.distances.join(", ")} · {r.place}</span>
        {(s?.start || s?.note) && <span className="block">{[s.start && `Starts: ${s.start}`, s.note].filter(Boolean).join(". ")}.</span>}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 sm:justify-end">
        {s?.places && <span className={s.places === "open" ? "font-semibold text-accent" : "text-muted"}>{PLACES_LABEL[s.places]}</span>}
        <a href={r.url} rel="noopener" target="_blank" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">Race website</a>
        {t && <Link href={`/locations/${t.slug}`} className="text-muted underline decoration-line underline-offset-4 hover:text-accent">Trainers near {t.name}</Link>}
      </div>
    </li>
  );
}

export default function NewYearRacesPage() {
  const eve = on(NYE);
  const day = on(NYD);
  const both = [...eve, ...day];
  const open = both.filter(isOpen);
  const over = festiveRacesOver();
  const weekend = upcomingRaces().filter((r) => r.date && WEEKEND.includes(r.date));
  const parkruns = festiveCounts().newYear;
  const nearMe = [...both, ...weekend].flatMap((r) => {
    const t = townOf(r);
    return t ? [{ slug: r.slug, name: r.name, when: raceWhen(r), distances: r.distances.join(", "), lat: t.lat, lng: t.lng }] : [];
  });
  const openOn = (races: Race[]) => list(races.filter(isOpen).map((r) => r.name));
  const days = FESTIVE_DAYS.filter((d) => d.date === NYE || d.date === NYD);

  const faqs = [
    { q: "Are there races on New Year's Day 2027?", a: `Yes. We list ${day.length} UK races on Friday 1 January 2027. When we checked on ${checkedLabel}, these still had places: ${openOn(day)}.` },
    { q: "Which New Year's Eve races still have places?", a: `On ${checkedLabel}, these were open for Thursday 31 December 2026: ${openOn(eve)}. The St Albans New Year's Eve 10K and the Trails and Ales fell race had sold out.` },
    { q: "Is there a midnight run on New Year's Eve?", a: "Yes. The New Year's Eve Midnight Run in The Quarry, Shrewsbury has 2.5K, 5K and 10K options, with the first runners off at 11.45pm on 31 December." },
    { q: "Can I enter on the day?", a: "Sometimes. Broadstone Quarter Marathon in Poole takes entries on the day if there is space. The HogmanHoway 5K in Newcastle does not, and the Serpentine 10K in Hyde Park doesn't guarantee any. Check the race's own page before you travel." },
    { q: "Is there a free run on New Year's Day?", a: `Yes. ${parkruns} UK parkruns are putting on a free run on New Year's Day. Our list shows which ones.` },
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "New Year's Eve and New Year's Day races", itemListElement: both.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/races/${r.slug}`), name: r.name })) }} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "New Year races", href: PATH }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <p className="eyebrow text-accent">31 December 2026 and 1 January 2027</p>
              <h1 className="display mt-3 text-4xl sm:text-6xl">New Year’s Day and New Year’s Eve races</h1>
              {over ? (
                <p className="mt-5 max-w-2xl text-lg text-muted">
                  These were the races that saw in 2027. For what’s next, <Link href="/races" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">see every UK race we list</Link>.
                </p>
              ) : (
                <p className="mt-5 max-w-2xl text-lg text-muted">
                  {day.length} UK races on New Year’s Day and {eve.length} on New Year’s Eve. We checked their own pages on {checkedLabel}, and {open.length} still had places.
                </p>
              )}
              <dl className="mt-8 grid max-w-2xl grid-cols-2 border-t-2 border-ink">
                {days.map((d) => (
                  <div key={d.date} className="border-r border-line py-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-4">
                    <dt className="text-sm font-semibold">
                      <a href={`#day-${d.date}`} className="hover:text-accent">{d.name}</a>
                      <span className="block text-xs font-normal text-muted">{d.short}</span>
                    </dt>
                    <dd className="display mt-2 text-4xl tabular-nums sm:text-5xl">{on(d.date).length}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <figure>
                <div className="relative aspect-[16/10] overflow-hidden bg-soft">
                  <Image src="/photos/race-crowd.jpg" alt="A crowd of runners in bright kit streams past the glass office towers of Canary Wharf in London during a road race" fill priority sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="mt-2 text-xs text-muted">
                  Photo: <a href="https://unsplash.com/photos/runners-participate-in-a-marathon-on-a-city-street-8pNsZRjxtnw" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">Henry Ren on Unsplash</a>
                </figcaption>
              </figure>
              {!over && <div className="mt-6"><RacesNearMe races={nearMe} /></div>}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        {[...days].reverse().map((d) => (
          <div key={d.date} id={`day-${d.date}`} className="mb-14 scroll-mt-24">
            <p className="eyebrow text-accent">{d.short}</p>
            <h2 className="display mt-2 text-3xl">{d.name} races</h2>
            <ul className="mt-4 max-w-4xl border-t-2 border-ink">{on(d.date).map((r) => <RaceRow key={r.slug} r={r} />)}</ul>
          </div>
        ))}
        {weekend.length > 0 && (
          <div className="mb-14">
            <p className="eyebrow text-accent">Sat 2 and Sun 3 Jan</p>
            <h2 className="display mt-2 text-3xl">First weekend of 2027</h2>
            <ul className="mt-4 max-w-4xl border-t-2 border-ink">{weekend.map((r) => <RaceRow key={r.slug} r={r} />)}</ul>
          </div>
        )}
        <p className="max-w-3xl text-sm text-muted">
          Places and start times were read from each race’s own website or entry page on {checkedLabel} 2026 and can change quickly. Bad weather can also cancel a race at short notice,
          so check the race website before you travel. {SITE_NAME} isn’t connected to any of these events.
        </p>
      </section>

      <JanuaryTowns />

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Race full, or fancy something free?</h2>
            <p className="mt-4 max-w-xl text-muted">{parkruns} UK parkruns are on for New Year’s Day. They’re 5K, free and open to walkers.</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/new-years-day-parkruns" className="btn">New Year’s Day parkruns</Link>
              <Link href="/races/january-2027" className="btn-dark">All January races</Link>
            </div>
          </div>
          <div>
            <h2 className="display text-2xl">New Year race questions</h2>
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
