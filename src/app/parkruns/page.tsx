import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs } from "@/components/Faqs";
import { ParkrunFinder, type ParkrunTuple } from "@/components/ParkrunFinder";
import { festiveCounts, festiveOver } from "@/lib/festive-parkruns";
import { nextSaturday, parkrunCounties, placedParkruns } from "@/lib/parkrun-counties";
import { SITE_NAME } from "@/lib/site";
import { CITIES, NATIONS } from "@/lib/taxonomy";

export const revalidate = 21600;

const PHOTO = "/photos/parkrun-finish-sign.jpg";

export async function generateMetadata(): Promise<Metadata> {
  const n = (await placedParkruns()).filter((e) => !e.junior).length;
  return {
    title: n ? `Parkrun near me: find all ${n} UK parkruns by town or county` : "Parkrun near me: find UK parkruns by town or county",
    description: `Find your nearest parkrun this Saturday. Type your town or use your location to sort ${n ? `all ${n}` : "the"} free UK 5k events by distance, plus junior parkruns for ages 4 to 14 on Sundays.`,
    alternates: { canonical: "/parkruns" },
    openGraph: { title: `Find your nearest parkrun | ${SITE_NAME}`, url: "/parkruns", images: [{ url: PHOTO, width: 1800, height: 1500 }] },
  };
}

export default async function ParkrunsPage() {
  const [all, counties] = await Promise.all([placedParkruns(), parkrunCounties()]);
  const fiveK = all.filter((e) => !e.junior).length;
  const juniors = all.length - fiveK;
  const events: ParkrunTuple[] = all.map((e) => [e.slug, e.name, Number(e.lat.toFixed(4)), Number(e.lng.toFixed(4)), e.junior ? 1 : 0, e.town.name, e.town.slug]);
  const biggest = [...counties].map((c) => ({ c, n: c.events.filter((e) => !e.junior).length })).sort((a, b) => b.n - a.n).slice(0, 3);

  const faqs = [
    { q: "When is the next parkrun?", a: `Parkrun is every Saturday morning, so the next one is ${nextSaturday()}. Events are sometimes called off for ice, storms or other events in the park, so check your event's own page before you set off.` },
    { q: "What time does parkrun start?", a: "Saturday parkruns usually start at 9am in England and Wales and 9.30am in Scotland and Northern Ireland. Check your event's own page, as a few differ." },
    { q: "Is parkrun free, and do I need to sign up?", a: "It is free. Register once on parkrun's website and bring your barcode, and you can turn up at any event. You can run without a barcode, but you won't get a time." },
    { q: "Can I walk a parkrun?", a: "Yes. Walkers are welcome and there is no time limit. A volunteer tail walker always finishes last, so you won't be the one at the back." },
    ...(fiveK ? [{ q: "How many parkruns are there in the UK?", a: `Parkrun's own list has ${fiveK} Saturday 5k events and ${juniors} junior events in the UK.${biggest.length === 3 ? ` The most are in and around ${biggest[0].c.county.name} (${biggest[0].n}), ${biggest[1].c.county.name} (${biggest[1].n}) and ${biggest[2].c.county.name} (${biggest[2].n}), going by the nearest town we cover.` : ""}` }] : []),
    { q: "What is junior parkrun?", a: "A free 2k run for children aged 4 to 14, usually on Sunday mornings. Choose Junior 2k in the finder above to see the nearest." },
  ];

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "Parkruns", href: "/parkruns" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <p className="eyebrow text-accent">Next one: {nextSaturday()}</p>
              <h1 className="display mt-3 text-4xl sm:text-6xl">Find your nearest parkrun</h1>
              <p className="mt-5 max-w-2xl text-lg text-muted">
                {fiveK ? `${fiveK} parks and seafronts across the UK` : "Parks and seafronts across the UK"} put on a free 5k every Saturday morning. Type your town, or let us sort them by distance from you.
              </p>
              {!festiveOver() && (
                <p className="mt-4 max-w-2xl border-l-4 border-accent pl-4 text-sm">
                  Running on New Year’s Day? <Link href="/new-years-day-parkruns" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">See the {festiveCounts().newYear} parkruns that are on</Link>.
                </p>
              )}
              <div className="mt-8 max-w-2xl">
                {events.length ? (
                  <ParkrunFinder events={events} towns={CITIES.map((c) => [c.name, c.lat, c.lng])} />
                ) : (
                  <p className="border-t-2 border-ink pt-5 text-muted">We can’t reach parkrun’s event list right now. <a href="https://www.parkrun.org.uk/events/" className="underline">Find your event on parkrun’s own site</a>.</p>
                )}
              </div>
            </div>
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden bg-soft">
                <Image src={PHOTO} alt="A bright yellow parkrun finish sign and a stack of orange cones beside the sea on a clear winter morning" fill priority sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw" className="object-cover object-[50%_40%]" />
              </div>
              <figcaption className="mt-2 text-xs text-muted">
                Photo: <a href="https://unsplash.com/photos/finish-line-sign-with-orange-cones-by-water-te8tsT2jEek" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">C on Unsplash</a>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {counties.length > 0 && (
        <section id="counties" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12">
          <h2 className="display text-3xl">Parkruns by county</h2>
          {NATIONS.map((nation) => {
            const list = counties.filter((c) => c.county.nation === nation);
            if (!list.length) return null;
            return (
              <div key={nation} className="mt-8">
                <h3 className="eyebrow text-accent">{nation}</h3>
                <ul className="mt-3 grid gap-x-10 border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((c) => (
                    <li key={c.county.slug}>
                      <Link href={`/parkruns/${c.county.slug}`} className="flex justify-between gap-4 border-b border-line py-2 font-semibold hover:text-accent">
                        <span>{c.county.name}</span>
                        <span className="text-sm font-normal text-muted">{c.events.length}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <p className="mt-6 max-w-3xl text-sm text-muted">
            Names and places come from parkrun’s own event list, refreshed every week. Each event sits under the county of the nearest town we cover. {SITE_NAME} isn’t connected to parkrun.
          </p>
        </section>
      )}

      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="display text-3xl">Want to go further, or faster?</h2>
          <p className="mt-3 max-w-2xl text-muted">A local running coach can help you get to your first 5k, or from there to a 10K or half marathon.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link href="/specialisms/running" className="btn">Find a running coach</Link>
            <Link href="/races/5k-races" className="btn-dark">5K races</Link>
            <Link href="/articles/couch-to-5k-what-your-first-5k-is-really-like" className="font-semibold underline decoration-line underline-offset-4 hover:text-accent">What your first 5k is really like</Link>
          </div>
        </div>
      </section>
      <Faqs title="Parkrun questions" faqs={faqs} />
    </>
  );
}
