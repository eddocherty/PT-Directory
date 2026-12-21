import Image from "next/image";
import { NewYearSignup } from "@/components/NewYearSignup";
import Link from "next/link";
import { articleBy, readerArticles, readingMinutes, sectionName, type Article } from "@/lib/articles";
import { mostReadArticleSlugs } from "@/lib/article-stats";
import { AllFilters } from "@/components/AllFilters";
import { ShopBanner } from "@/components/ShopPromo";
import { TrainerCard } from "@/components/TrainerCard";
import { CITIES, FITNESS_GOALS, TRAINING_STYLES } from "@/lib/taxonomy";
import { featuredTrainers } from "@/lib/trainers";
import { Arrow } from "@/components/Arrow";
import { JsonLd } from "@/components/JsonLd";
import { UkTownMap } from "@/components/UkTownMap";
import { SITE_NAME, TAGLINE, TAGLINE_LINES, abs } from "@/lib/site";
import { BRAND } from "@/brand";
import { LEGAL } from "@/lib/legal";
import { allTownStats, townIndexable, ukCounts } from "@/lib/stats";
import { topicBySlug } from "@/lib/topics";
import type { Metadata } from "next";
import { FactStrip } from "@/components/Facts";
import { SeasonalStrip } from "@/components/SeasonalStrip";
import { buildFacts } from "@/lib/facts";
import { TOOLS } from "@/lib/tools";
import { upcomingRaces } from "@/lib/races";
import { RaceRows } from "@/components/RaceList";
import { SplitLetters } from "@/components/SplitLetters";
import { HeroWhere } from "@/components/HeroWhere";
import { NearMeTown } from "@/components/NearMeTown";
import { TownRail } from "@/components/TownRail";

/** The home page is the site's hub for "personal trainer directory UK" and the plain "personal trainer" searches,
 *  so its title and description say exactly that, with the real live counts. */
export async function generateMetadata(): Promise<Metadata> {
  const uk = await ukCounts();
  const n = uk.total ? uk.total.toLocaleString("en-GB") : "";
  return {
    title: { absolute: `Personal trainer directory UK: find a PT near you | ${SITE_NAME}` },
    description: n
      ? `${SITE_NAME} is a UK directory of ${n} independent personal trainers in ${CITIES.length} towns. Find 1-2-1 personal training, private PTs, Pilates, small group and online coaches near you.`
      : `${SITE_NAME} is a UK directory of independent personal trainers. Find 1-2-1 personal training, private PTs, Pilates, small group and online coaches near you.`,
    alternates: { canonical: "/" },
  };
}

// Refresh featured trainers every 5 minutes rather than freezing them at build time.
export const revalidate = 300;

const STYLE_TILES = ["strength", "pilates", "boxing", "yoga", "running", "bootcamp"];
/** Good first reads, shown until there is enough traffic for a real "most read" list. */
const START_HERE = ["personal-trainer-pt-private-trainer-names", "how-to-check-a-personal-trainer-is-qualified", "pilates-for-beginners", "what-happens-in-a-personal-training-session", "online-vs-in-person-personal-training"];

const GOAL_LIST = ["weight-loss", "muscle-gain", "pre-post-natal", "rehab", "older-adults", "confidence", "sports-performance", "general-fitness"];

export default async function Home() {
  const [featured, stats, uk, mostRead] = await Promise.all([featuredTrainers(4), allTownStats(), ukCounts(), mostReadArticleSlugs().catch(() => [] as string[])]);
  const facts = buildFacts(uk, stats);
  // Articles: the newest three, plus a side list of the most read (or, until there's traffic, good first reads).
  const [lead, ...recent] = readerArticles().slice(0, 3);
  const pick = (slugs: string[]) => slugs.map(articleBy).filter((a): a is Article => !!a && a.slug !== lead.slug && !recent.includes(a));
  const side = pick(mostRead.length ? mostRead : START_HERE).slice(0, 4);
  const races = upcomingRaces();
  return (
    <>
      {/* Hero */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": abs("/#org"), name: SITE_NAME, url: abs("/"), logo: abs("/brand/localpt-icon-1000.png"), slogan: TAGLINE, founder: { "@type": "Person", name: LEGAL.entity ?? undefined }, sameAs: BRAND.profiles, description: "A UK directory of independent personal trainers, Pilates instructors and small studios.", areaServed: { "@type": "Country", name: "United Kingdom" } },
            {
              "@type": "WebSite",
              "@id": abs("/#site"),
              name: SITE_NAME,
              alternateName: `${SITE_NAME} personal trainer directory`,
              url: abs("/"),
              publisher: { "@id": abs("/#org") },
              inLanguage: "en-GB",
              potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${abs("/trainers")}?location={location}` }, "query-input": "required name=location" },
            },
          ],
        }}
      />
      <section data-spot className="spot-host relative overflow-hidden bg-soft text-ink">
        <div className="hero-spot" aria-hidden />
        <UkTownMap stats={stats} className="absolute top-8 hidden h-[calc(100%-4rem)] lg:right-[3%] lg:block xl:right-[7%]" />
        <div className="pointer-events-none relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:pb-24 sm:pt-20 lg:pr-[23rem] xl:pr-4 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_form]:pointer-events-auto">
          <h1 className="display text-5xl sm:text-7xl xl:text-8xl">
            <span className="eyebrow mb-4 block font-sans text-muted">The UK personal trainer directory</span>
            <SplitLetters text={TAGLINE_LINES[0]} /><br /><SplitLetters text={TAGLINE_LINES[1]} start={TAGLINE_LINES[0].length + 1} className="draw-line text-accent" />
          </h1>
          <form action="/trainers" className="mt-10 flex max-w-3xl flex-col gap-4 text-ink sm:flex-row sm:items-end sm:gap-6">
            <label className="hero-field flex-1">
              <span className="eyebrow text-muted">Where</span>
              <HeroWhere />
            </label>
            <label className="hero-field sm:w-56">
              <span className="eyebrow text-muted">Goal</span>
              <select name="goal" defaultValue="" className="mt-1 block w-full border-b-2 border-ink bg-transparent py-2 text-xl outline-none focus:border-accent">
                <option value="">Any goal</option>
                {FITNESS_GOALS.map((g) => <option key={g.slug} value={g.slug}>{g.name}</option>)}
              </select>
            </label>
            <button className="btn self-start text-lg sm:self-auto">Search</button>
          </form>
          <p className="mt-4 text-sm">
            <NearMeTown towns={CITIES.filter((c) => townIndexable(stats[c.slug])).map(({ slug, name, lat, lng }) => ({ slug, name, lat, lng }))} label="Or find trainers near me" />
          </p>
          <Link href="/match" className="group mt-8 flex max-w-xl items-center justify-between gap-4 border-y border-ink py-3.5 font-semibold hover:text-accent">
            <span>Not sure what you need? Find your training match</span>
            <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-muted group-hover:text-accent">1 min <Arrow className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
          </Link>
          <p className="mt-5 flex max-w-xl flex-wrap items-baseline gap-x-4 gap-y-2">
            <span className="text-xs font-medium text-muted">Popular</span>
            <Link href="/specialisms/pilates" className="chip">Pilates</Link>
            <Link href="/specialisms/bootcamp" className="chip">Bootcamps</Link>
            {["weight-loss", "pre-post-natal", "rehab"].map((g) => (
              <Link key={g} href={`/specialisms/${g}`} className="chip">
                {FITNESS_GOALS.find((x) => x.slug === g)?.name}
              </Link>
            ))}
          </p>
          <AllFilters />
        </div>
      </section>

      <SeasonalStrip />


      <FactStrip facts={facts} />

      {/* Styles */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 data-reveal="mask" className="display text-4xl sm:text-5xl"><span>How do you like to train?</span></h2>
          <Link href="/specialisms" className="btn-ghost">All specialisms</Link>
        </div>
        <div className="tilt-grid grid grid-cols-2 gap-3 md:grid-cols-3">
          {STYLE_TILES.map((slug, i) => {
            const topic = topicBySlug(slug)!;
            const n = uk.topics[slug] ?? 0;
            return (
              <Link
                key={slug}
                href={`/specialisms/${slug}`}
                data-tilt
                className={`tilt group relative flex min-h-[8.5rem] flex-col justify-between gap-4 overflow-hidden p-4 min-[400px]:p-5 sm:aspect-[4/3] md:aspect-[16/9] ${
                  i === 0 ? "bg-accent text-paper" : i % 2 ? "bg-soft" : "bg-zap"
                }`}
              >
                {/* Count and arrow share the top row, so the name gets the full tile width
                    and long words like "bootcamp" never have to split. */}
                <span className="flex items-center justify-between gap-3 text-sm font-medium">
                  <span className="opacity-90">{n > 0 ? `${n} trainer${n === 1 ? "" : "s"}` : ""}</span>
                  <Arrow className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" />
                </span>
                <span className="display tile-title relative">{TRAINING_STYLES.find((x) => x.slug === slug)?.name ?? topic.name}</span>
                <TileIcon slug={slug} />
                <span className="glare" aria-hidden />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Online coaching gets its own band, so the hero stays simple */}
      <section className="border-y border-line bg-zap">
        <Link href="/online" className="group mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
          <span className="flex items-baseline gap-5">
            {uk.online > 0 && <span className="display text-5xl tabular-nums text-accent sm:text-6xl">{uk.online}</span>}
            <span>
              <span className="display block text-2xl sm:text-3xl">Train online with a UK coach</span>
              <span className="mt-1 block text-muted">UK coaches listed here who also train clients online, so where you live doesn’t matter.</span>
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-2.5 self-start border-b-4 border-accent pb-1.5 pt-2 text-[15px] font-bold group-hover:text-accent sm:self-auto">
            See online coaches <Arrow className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <ShopBanner />

      {/* Featured */}
      {/* Only shown once enough trainers have real reviews, so the heading is always true. */}
      {featured.length >= 4 && (
        <section className="bg-soft">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="display text-4xl sm:text-5xl">Highest rated</h2>
              </div>
              <Link href="/trainers" className="btn-dark">See all trainers</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {featured.map((t) => <TrainerCard key={t.id} t={t} />)}
            </div>
          </div>
        </section>
      )}

      {/* Goals */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div>
            <h2 data-reveal="mask" className="display text-4xl sm:text-5xl"><span>What do you want to work on?</span></h2>
            <p className="mt-4 max-w-sm text-muted">Every trainer lists the goals they help with. Pick yours to see who specialises in it.</p>
          </div>
          <ul data-reveal="rows" className="grid gap-x-8 sm:grid-cols-2">
            {GOAL_LIST.map((slug) => {
              const topic = topicBySlug(slug)!;
              return (
                <li key={slug}>
                  <Link href={`/specialisms/${slug}`} className="row-wipe group flex items-baseline justify-between gap-4 border-b border-line py-4 hover:border-accent">
                    <span className="wipe-a text-lg font-semibold group-hover:text-accent">{topic.name}</span>
                    <span className="wipe-b text-sm tabular-nums text-muted">{uk.topics[slug] || ""}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Find a race: the next few big UK road races, with a clear way into the full race list on the running page. */}
      {races.length > 0 && (
        <section id="find-a-race" className="border-t border-line">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div>
              <p className="eyebrow text-accent">Find a race</p>
              <h2 data-reveal="mask" className="display mt-3 text-4xl sm:text-5xl"><span>Got a race in mind?</span></h2>
              <p className="mt-4 max-w-sm text-muted">
                {races.length} big UK road races coming up, from 5Ks to marathons, each with a countdown and the Monday to start a 12-week plan. Pick one, then find a running coach near you to get you to the start line.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                <Link href="/races" className="group inline-flex items-center gap-2.5 border-b-4 border-accent pb-1.5 pt-2 text-[15px] font-bold hover:text-accent">
                  Find a race: all {races.length} UK races <Arrow className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </Link>
                <Link href="/specialisms/running" className="group inline-flex items-center gap-2.5 border-b-4 border-ink pb-1.5 pt-2 text-[15px] font-bold hover:border-accent hover:text-accent">
                  Running coaches <Arrow className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
            <div>
              <p className="eyebrow text-muted">Coming up next</p>
              <RaceRows races={races.slice(0, 5)} />
            </div>
          </div>
        </section>
      )}

      <NewYearSignup />

      {/* Tools */}
      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-center">
          <div>
            <h2 data-reveal="mask" className="display text-4xl sm:text-5xl"><span>Not sure where to start?</span></h2>
            <p className="mt-4 max-w-sm text-paper/70">Free tools that give you a straight answer in under a minute. No sign-up.</p>
          </div>
          <ul className="divide-y divide-paper/15 border-y border-paper/15">
            {TOOLS.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="group relative flex items-center justify-between gap-4 py-5">
                  <span>
                    <span className="display block text-2xl group-hover:text-[#9db8f2]">{t.title}</span>
                    <span className="mt-1 block text-sm text-paper/65">{t.text}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-paper/70 group-hover:text-paper">{t.time} <Runner /></span>
                  <span className="tool-bar" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Articles funnel. Sits below the trainer search, tools and shop, so the directory stays the main event.
          The intro carries the other names people search for (1-2-1, private, mobile, online). */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-x-14 gap-y-10 px-4 py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div>
            <p className="eyebrow text-accent">Articles</p>
            <h2 data-reveal="mask" className="display mt-3 text-4xl sm:text-5xl"><span>Worth a read</span></h2>
            <p className="mt-4 max-w-sm text-muted">
              Straight-talking pieces on training, running and Pilates, plus what a PT, 1-2-1 coach, private, mobile or online trainer actually does for you.
            </p>
            <Link href="/articles" className="btn mt-6">All articles</Link>
            <p className="eyebrow mt-10 border-b border-ink pb-3">{mostRead.length ? "Most read this month" : "Start here"}</p>
            <ol>
              {side.map((a, i) => (
                <li key={a.slug}>
                  <Link href={`/articles/${a.slug}`} className="group flex gap-4 border-b border-line py-3.5">
                    <span className="w-6 shrink-0 pt-0.5 text-sm font-bold tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1 font-semibold leading-snug group-hover:text-accent">{a.headline}</span>
                    <span className="shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted">{readingMinutes(a)} min</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="eyebrow border-b border-ink pb-3">Latest</p>
            <Link href={`/articles/${lead.slug}`} data-para className="group mt-5 block">
              <div className="relative aspect-[16/9] overflow-hidden bg-soft">
                <Image src={`/articles/${lead.slug}.jpg`} alt={lead.photo.alt} fill sizes="(min-width: 1024px) 760px, 100vw" data-para-img className="para-img scale-[1.06] object-cover" />
              </div>
              <p className="chip mt-4">{sectionName(lead.section)}</p>
              <p className="display mt-2 text-2xl group-hover:text-accent sm:text-3xl"><span className="sweep">{lead.headline}</span></p>
              <p className="mt-2 max-w-2xl text-muted">{lead.summary}</p>
            </Link>
            <ul className="mt-6 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
              {recent.map((a) => (
                <li key={a.slug}>
                  <Link href={`/articles/${a.slug}`} className="group flex gap-4">
                    <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden bg-soft">
                      <Image src={`/articles/${a.slug}.jpg`} alt={a.photo.alt} fill sizes="112px" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-accent">{sectionName(a.section)}</p>
                      <p className="mt-1 font-bold leading-snug group-hover:text-accent">{a.headline}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* F: the headline numbers, rolling up as they come into view. Real live counts. */}
      {uk.total > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-6">
          <div className="grid grid-cols-1 border-t border-ink sm:grid-cols-3">
            {[
              { n: uk.total, label: "independent trainers listed", href: "/trainers" },
              { n: CITIES.length, label: "UK towns and cities covered", href: "/locations" },
              { n: uk.online, label: "coach online too", href: "/online" },
            ].map((x) => (
              <Link key={x.label} href={x.href} className="group border-b border-line py-6 pr-6 hover:border-accent">
                <span data-roll className="display block text-6xl tabular-nums text-accent sm:text-7xl">{x.n.toLocaleString("en-GB")}</span>
                <span className="mt-3 flex items-center gap-2 text-muted group-hover:text-ink">{x.label} <Arrow className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Cities: a strip of towns that only moves when you drag, swipe or press its arrows */}
      <TownRail towns={CITIES.filter((c) => c.popular).map((c) => ({ slug: c.slug, name: c.name, total: stats[c.slug]?.total ?? 0 }))} allCount={CITIES.length} />

    </>
  );
}

/** G: a big faint line drawing for each style tile, which jumps when you point at the tile. */
const TILE_ICONS: Record<string, React.ReactNode> = {
  strength: <path d="M10 50h80M18 36v28M28 30v40M72 30v40M82 36v28" />,
  pilates: <><circle cx="50" cy="22" r="9" /><path d="M50 34v26M50 44l-22 14M50 44l22 14M50 60l-16 26M50 60l16 26" /></>,
  boxing: <path d="M28 30h34a14 14 0 0 1 14 14v16a14 14 0 0 1-14 14H38a10 10 0 0 1-10-10zM28 50h20" />,
  yoga: <><circle cx="50" cy="20" r="9" /><path d="M50 32v30M20 50h60M50 62l-22 22h44z" /></>,
  running: <><circle cx="60" cy="18" r="9" /><path d="M56 32l-12 22 16 10-6 24M44 54l-18 6M58 36l18 10" /></>,
  bootcamp: <path d="M14 80l20-40 16 24 14-18 22 34z" />,
};
function TileIcon({ slug }: { slug: string }) {
  const icon = TILE_ICONS[slug];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="tile-icon pointer-events-none absolute -bottom-3 -right-2 w-[34%] max-w-[8rem] opacity-[0.11]" fill="none" stroke="currentColor" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      {icon}
    </svg>
  );
}

/** L: the little runner on the tool rows, who jogs while you point at the row. */
function Runner() {
  return (
    <svg viewBox="0 0 22 16" aria-hidden className="h-4 w-5">
      <g className="jog">
        <circle cx="13" cy="3" r="2" fill="currentColor" />
        <path d="M12 6l-3 4 3 2-1 4M9 10l-4 1M12 7l4 2" stroke="currentColor" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
