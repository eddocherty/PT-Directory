import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faqs } from "@/components/Faqs";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { groupByRegion } from "@/lib/coach-regions";
import { HYROX_CHECKED, STATIONS, daysTo, hyroxEvents, hyroxYear } from "@/lib/hyrox";
import { hyroxTowns } from "@/lib/hyrox-towns";
import { SITE_NAME, abs, seoTitle } from "@/lib/site";
import { allTownStats, townTopicIndexable } from "@/lib/stats";
import { placedTrainersMentioning } from "@/lib/trainers";

export const revalidate = 21600;

const PHOTO = "/photos/hyrox-sled-push.jpg";

export async function generateMetadata(): Promise<Metadata> {
  const cities = hyroxEvents().map((e) => e.city.replace(" Olympia", ""));
  return {
    title: seoTitle(`HYROX UK ${hyroxYear()}: dates, stations, weights and coaches`),
    description: `${cities.length ? `HYROX ${hyroxYear()} dates for ${cities.join(", ")}. ` : ""}All eight stations in order, the weights for each division, and UK trainers who mention HYROX.`,
    alternates: { canonical: "/hyrox" },
    openGraph: { title: `HYROX in the UK: dates, stations and coaches | ${SITE_NAME}`, url: "/hyrox", images: [{ url: PHOTO, width: 1800, height: 1125 }] },
  };
}

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));
const link = "font-semibold underline decoration-line underline-offset-4 hover:text-accent";

function countdown(start: string) {
  const d = daysTo(start);
  if (d <= 0) return "On now";
  return d < 14 ? `${d} ${d === 1 ? "day" : "days"} to go` : `${Math.floor(d / 7)} weeks to go`;
}

export default async function HyroxPage() {
  const events = hyroxEvents();
  const [trainers, stats, towns] = await Promise.all([placedTrainersMentioning("hyrox").catch(() => []), allTownStats(), hyroxTowns()]);
  const regions = groupByRegion(trainers);
  const places = regions.filter((r) => r.slug !== "online");
  const next = events[0];
  const online = trainers.filter((t) => t.online).length;
  const weighted = STATIONS.filter((s) => s.weights);

  const biggest = [...places].sort((a, b) => b.coaches.length - a.coaches.length).slice(0, 3);

  const faqs = [
    ...(events.length ? [{ q: `When is HYROX in the UK in ${hyroxYear()}?`, a: `${list(events.map((e) => `${e.city} is on ${e.when} at ${e.venue.split(",")[0]}`))}. We read these dates on hyrox.com on ${HYROX_CHECKED}. The daily schedules are provisional, so check the event page before you book travel.` }] : []),
    { q: "What do you do in a HYROX race?", a: `You run 1 km, do a workout station, and repeat that eight times: ${list(STATIONS.map((s) => `${s.name} (${s.amount})`))}. That makes 8 km of running and eight stations, always in the same order.` },
    { q: "How long does HYROX take?", a: "HYROX's own support pages say most people finish in about 90 minutes, that some take more than three hours, and that there is no official time cap." },
    { q: "Can beginners do HYROX?", a: "Yes. You don't have to qualify for a normal race, and the Open division uses lighter weights than Pro. Doubles lets two people run together and share the stations, and a relay splits the race between four, so each person does two runs and two stations." },
    { q: "How old do you have to be?", a: "The 2026/27 singles rulebook says racers must be at least 16 years old on race day." },
    { q: "How heavy is the sled in HYROX?", a: "The sled push, including the sled, is 102 kg for women in the Open division, 152 kg for women in Pro and men in Open, and 202 kg for men in Pro. The sled pull is lighter: 78 kg, 103 kg and 153 kg." },
    ...(biggest.length === 3 ? [{ q: "How do I find a HYROX coach near me?", a: `Pick your region in the list on this page. We list ${trainers.length} UK trainers and studios who mention HYROX, across ${places.length} regions, with the most in ${list(biggest.map((r) => `${r.name} (${r.coaches.length})`))}. Ask whether they hold a HYROX coaching qualification, whether they have raced it themselves, and which stations you can practise with them.` }] : []),
    { q: "Do I need a coach to train for HYROX?", a: `No, but one helps if you're strong and can't run, or run and can't lift. A coach can also check your sled, lunge and wall ball technique before you do them tired.${trainers.length ? ` We list ${trainers.length} UK trainers whose listing mentions HYROX${online ? `, ${online} of whom coach online` : ""}.` : ""}` },
  ];

  return (
    <>
      {trainers.length > 0 && <JsonLd data={itemList(trainers.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />}
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "Races", href: "/races" }, { name: "HYROX", href: "/hyrox" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <p className="eyebrow text-accent">Eight runs, eight stations, one finish line</p>
              <h1 className="display mt-3 text-4xl sm:text-6xl">HYROX in the UK, {hyroxYear()}</h1>
              <p className="mt-5 max-w-2xl text-lg text-muted">
                Run a kilometre, push a sled, run another, pull it back. HYROX is the indoor fitness race half your gym is talking about.
                Here is where it’s on, what you’ll have to do, how heavy it is, and who can help you train for it.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
                {trainers.length > 0 && <a href="#coaches" className="btn">Find a HYROX coach</a>}
                <Link href="/articles/hyrox-for-beginners" className="btn-ghost">First one? Start here</Link>
              </div>
              {next && (
                <a href={`#${next.slug}`} className="group mt-8 flex max-w-2xl items-end justify-between gap-6 border-y-2 border-ink py-5">
                  <span>
                    <span className="eyebrow block text-muted">{daysTo(next.start) <= 0 ? "On now" : "Next up"}</span>
                    <span className="display mt-1 block text-2xl group-hover:text-accent sm:text-3xl">{next.city}, {next.when}</span>
                  </span>
                  {daysTo(next.start) > 0 && <span className="shrink-0 text-right"><span className="display block text-4xl tabular-nums text-accent sm:text-5xl">{daysTo(next.start)}</span><span className="text-sm text-muted">{daysTo(next.start) === 1 ? "day" : "days"} to go</span></span>}
                </a>
              )}
            </div>
            <figure>
              <div className="relative aspect-[16/10] overflow-hidden bg-soft">
                <Image src={PHOTO} alt="Two competitors lean into weighted sleds, pushing them along an indoor race track in front of a crowd" fill priority sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw" className="object-cover" />
              </div>
              <figcaption className="mt-2 text-xs text-muted">
                Photo: <a href="https://unsplash.com/photos/competitors-push-weighted-sleds-on-a-track-indoors-2lsuozrfM3c" className="underline decoration-line underline-offset-2 hover:text-accent" rel="noopener" target="_blank">Grace Anne Bobadilla on Unsplash</a>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="dates" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12">
        <h2 className="display text-3xl sm:text-4xl">HYROX UK dates</h2>
        {events.length ? (
          <ul className="mt-5 border-t-2 border-ink">
            {events.map((e) => {
              const coached = towns.some((t) => t.city.slug === e.town);
              const strength = townTopicIndexable(stats[e.town], "strength");
              return (
                <li key={e.slug} id={e.slug} className="grid scroll-mt-24 gap-x-8 gap-y-2 border-b border-line py-5 sm:grid-cols-[12rem_minmax(0,1fr)_auto]">
                  <div>
                    <h3 className="display text-2xl">{e.city}</h3>
                    <p className="text-sm font-semibold text-accent">{countdown(e.start)}</p>
                  </div>
                  <div>
                    <p className="font-semibold">{e.when}</p>
                    <p className="text-sm text-muted">{e.venue}</p>
                    <p className="text-sm text-muted">{e.days}</p>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm sm:flex-col sm:items-end">
                    <a href={e.url} rel="noopener" target="_blank" className={link}>Event page</a>
                    <Link href={`/locations/${e.town}${coached ? "/hyrox" : strength ? "/strength" : ""}`} className={link}>{coached ? "HYROX coaches" : strength ? "Strength coaches" : "Trainers"} near {e.city.replace(" Olympia", "")}</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 max-w-2xl text-muted">This season’s UK events have finished. New dates are announced at <a href="https://hyrox.com/find-my-race/" rel="noopener" target="_blank" className={link}>hyrox.com</a>.</p>
        )}
        <p className="mt-4 max-w-3xl text-sm text-muted">
          Read from each event’s page on hyrox.com on {HYROX_CHECKED}. Daily schedules are provisional and tickets are sold by HYROX, so check there before booking. {SITE_NAME} isn’t connected to HYROX.
        </p>
      </section>

      <section id="stations" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="display text-3xl sm:text-4xl">The eight stations, in order</h2>
          <p className="mt-3 max-w-2xl text-muted">You run 1 km before every one of them. The order and distances don’t change from race to race.</p>
          <ol className="mt-6 grid gap-x-12 border-t-2 border-ink md:grid-cols-2">
            {STATIONS.map((s, i) => (
              <li key={s.name} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b border-line py-4">
                <span className="display text-2xl tabular-nums text-accent">{i + 1}</span>
                <div>
                  <h3 className="flex items-baseline justify-between gap-4 text-lg font-bold">{s.name} <span className="shrink-0 text-base tabular-nums">{s.amount}</span></h3>
                  <p className="mt-1 text-sm text-muted">{s.what}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2 id="weights" className="display mt-14 scroll-mt-24 text-3xl sm:text-4xl">HYROX weights by division</h2>
          <p className="mt-3 max-w-2xl text-muted">Sled weights include the sled. The SkiErg, burpee broad jumps and rowing are the same for everyone.</p>
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="HYROX weights by division">
            <table className="w-full border-t-2 border-ink text-left text-[13px] sm:text-[15px]">
              <thead>
                <tr className="border-b border-ink align-bottom text-xs text-muted sm:text-sm">
                  <th scope="col" className="py-2 pr-4 font-semibold">Station</th>
                  {["Women Open", "Women Pro", "Men Open", "Men Pro"].map((h) => <th key={h} scope="col" className="py-2 pl-2 text-right font-semibold sm:pl-4">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {weighted.map((s) => (
                  <tr key={s.name} className="border-b border-line">
                    <th scope="row" className="py-3 pr-2 font-semibold sm:pr-4">{s.name}</th>
                    {s.weights!.map((w, i) => <td key={i} className="whitespace-nowrap py-3 pl-2 text-right sm:pl-4 tabular-nums">{w}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 max-w-3xl text-sm text-muted">
            Source: <a href="https://maintain.hyrox.com/rulebooks/HYROX_RulebookSingles_EN.pdf" rel="noopener" target="_blank" className={link}>HYROX singles rulebook, 2026/27</a>. Women’s doubles use the Women Open weights. Men’s and mixed doubles use the Men Open weights.
          </p>
        </div>
      </section>

      {trainers.length > 0 && (
        <section id="coaches" className="scroll-mt-24 border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <h2 className="display text-3xl sm:text-4xl">HYROX coaches by region</h2>
            <p className="mt-3 max-w-2xl text-muted">
              {trainers.length} UK trainers and small studios whose own page mentions HYROX{online ? `, ${online} of whom coach online` : ""}. Some hold a HYROX coaching
              qualification, some run race sessions and some help clients prepare one to one. Open a listing to see which, then contact them direct.
            </p>
            {regions.length > 1 && (
              <ul className="mt-6 grid gap-x-8 border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
                {regions.map((r) => (
                  <li key={r.slug}>
                    <a href={`#coaches-${r.slug}`} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 font-semibold hover:text-accent">
                      <span>{r.name}</span>
                      <span className="tabular-nums text-muted">{r.coaches.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {regions.map((r) => (
              <div key={r.slug} id={`coaches-${r.slug}`} className="mt-12 scroll-mt-24">
                <h3 className="display text-2xl sm:text-3xl">{r.name}</h3>
                <ul className="mt-3 grid gap-x-8 border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
                  {r.coaches.map((c) => (
                    <li key={c.id}>
                      <Link href={`/trainers/${c.slug}`} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-sm hover:text-accent">
                        <span className="min-w-0 font-semibold">{c.name}</span>
                        <span className="shrink-0 text-right text-muted">{r.slug === "online" ? "Online" : c.town}{r.slug !== "online" && c.online ? " + online" : ""}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="mt-8 max-w-2xl text-muted">
              Nobody near you? HYROX is running plus strength, so a <Link href="/specialisms/running" className={link}>running coach</Link> or a <Link href="/specialisms/strength" className={link}>strength coach</Link> who has worked with race goals can cover most of it.
            </p>
            <Link href="/register" className="mt-6 inline-flex items-center gap-2 border-b-4 border-accent pb-1 font-bold hover:text-accent">Coach HYROX? Get listed here <Arrow className="h-3.5 w-3.5" /></Link>
          </div>
        </section>
      )}

      <Faqs title="HYROX questions, answered" faqs={faqs} />

      <LinkSections>
        <LinkList
          title="HYROX training by town"
          items={[...towns].sort((a, b) => a.city.name.localeCompare(b.city.name)).map((t) => ({ href: `/locations/${t.city.slug}/hyrox`, label: t.city.name, count: t.coaches.length }))}
        />
        <LinkList
          title="Train for it"
          items={[
            { href: "/articles/hyrox-for-beginners", label: "HYROX for beginners" },
            { href: "/specialisms/functional", label: "Functional training coaches" },
            { href: "/specialisms/endurance", label: "Endurance coaches" },
            { href: "/online/strength", label: "Online strength coaches" },
            { href: "/tools/running-pace-calculator", label: "Running pace calculator" },
            { href: "/tools/heart-rate-zone-calculator", label: "Heart rate zone calculator" },
            { href: "/races/10k-races", label: "UK 10K races" },
          ]}
        />
      </LinkSections>
    </>
  );
}
