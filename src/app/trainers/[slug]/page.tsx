import type { Metadata } from "next";
import { Arrow } from "@/components/Arrow";
import Link from "next/link";
import { ONLINE_MIN, ONLINE_PAGES, onlineCounts } from "@/lib/online";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { ReviewForm } from "@/components/ReviewForm";
import { ShopProfileCard } from "@/components/ShopPromo";
import { Stars } from "@/components/Stars";
import { Avatar } from "@/components/Avatar";
import { ArticleCard } from "@/components/NextUp";
import { articlesForTopics } from "@/lib/articles";
import { FITNESS_GOALS, SPORTS, TRAINING_STYLES, nameFor } from "@/lib/taxonomy";
import { ROSTRA_URL, abs, SITE_NAME } from "@/lib/site";
import { allAreaStats, allTownStats, areaIndexable, areaKey, countySlug, nearestTown, townFor, townTopicIndexable } from "@/lib/stats";
import { AREAS, AREA_RADIUS } from "@/lib/areas";
import { milesBetween } from "@/lib/geocode";
import { Rows, type Row } from "@/components/TownGuide";
import { parkrunUrl, parkrunsNear, ukParkruns } from "@/lib/parkrun";
import { TOWN_RADIUS, lowerFirst, topicBySlug, topicLower } from "@/lib/topics";
import { cachedSearch, getTrainer, isThin, pointOf, type Trainer } from "@/lib/trainers";
import { CITIES } from "@/lib/taxonomy";
import { cachedPaidProfile, getPaidProfile } from "@/lib/paid";
import { profileDescription } from "@/lib/profile-snippet";
import { cachedRostraLink } from "@/lib/rostra-link";
import { isAdmin } from "@/lib/admin-auth";
import { PaidLayout } from "@/components/paid/PaidLayout";
import { softBreaks } from "@/lib/soft-breaks";

/**
 * Heading size for a trainer's name, stepped down by its longest word, so one long word
 * ("Macclesfield", "Bodytransformation") fits the column whole instead of splitting mid-word.
 * Tablets (md, 768-1023px) get smaller sizes: the name shares the width with the photo there,
 * so its column is narrower than on a big phone.
 */
function nameSize(name: string) {
  // m and w are about half as wide again as other letters, so they count for more.
  const longest = Math.max(...name.split(/[\s\-/]+/).map((w) => w.length + (w.match(/[mwMW]/g)?.length ?? 0) / 2));
  if (longest >= 16) return "text-2xl min-[400px]:text-3xl sm:text-4xl md:text-2xl lg:text-4xl";
  if (longest >= 13) return "text-3xl min-[400px]:text-4xl sm:text-5xl md:text-3xl lg:text-4xl xl:text-5xl";
  if (longest >= 10) return "text-4xl min-[400px]:text-5xl md:text-4xl lg:text-5xl xl:text-6xl";
  if (longest >= 8) return "text-4xl min-[400px]:text-5xl sm:text-6xl md:text-5xl lg:text-6xl";
  return "text-4xl min-[400px]:text-5xl sm:text-6xl";
}

// years_experience was recorded in 2026; show a start year so it never goes stale.
const EXPERIENCE_BASE_YEAR = 2026;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTrainer((await params).slug, await isAdmin());
  if (!t) return {};
  if (t.status !== "published") return { title: `${t.name} (hidden)`, robots: { index: false, follow: false } };
  return {
    title: profileTitle(t),
    description: profileDescription(t),
    alternates: { canonical: `/trainers/${t.slug}` },
    // Profiles with too little detail stay out of Google; town pages cover them. So do the PureGym listings (Dec 2026):
    // 3,070 pages that share one template bio, which Google treats as near-duplicates and which can weigh on how it
    // rates the whole site. They stay live and linked for visitors. A PureGym trainer who takes a paid profile gets
    // their own words and photos, so their page goes back in.
    robots: isThin(t) || (t.source === "puregym" && !t.is_paid) ? { index: false, follow: true } : undefined,
  };
}

const GYM_STYLES = ["strength", "bodybuilding", "powerlifting", "hiit", "crossfit", "kettlebells", "calisthenics"];
/** Shorter, search-style words for a title than the filter labels ("Pre & post natal", "CrossFit style"). */
const FOCUS_WORDS: Record<string, string> = {
  strength: "strength", crossfit: "CrossFit", boxing: "boxing", running: "running", bootcamp: "bootcamps", hiit: "HIIT",
  pilates: "Pilates", "reformer-pilates": "reformer Pilates", "pre-post-natal": "pre and postnatal", "older-adults": "over 50s",
  rehab: "injury rehab", "sports-performance": "sports performance", "competition-prep": "competition prep",
};
/** Specialisms too broad to say anything in a title. */
const VAGUE = new Set(["general-fitness", "functional", "mobility", "flexibility", "confidence"]);

/**
 * "Name: reformer Pilates classes in Leeds", "Name: personal trainer in Leeds for strength and weight loss".
 * What the trainer actually does, from their own listed styles, so the result matches the search and stands out from
 * a page of identical "personal trainer" titles.
 */
function profileTitle(t: Trainer) {
  const has = (x: string) => t.styles.includes(x);
  const gym = GYM_STYLES.some(has);
  const only = (x: string) => t.styles.length > 0 && t.styles.every((s) => s === x || VAGUE.has(s));
  const role =
    // "Classes" fits both a solo instructor and a studio, and is what people type ("pilates classes coventry").
    has("reformer-pilates") && !gym ? "reformer Pilates classes"
    : has("pilates") && !gym ? "Pilates classes"
    : only("yoga") ? "yoga classes"
    : only("bootcamp") ? "outdoor bootcamp"
    : only("running") ? "running coach"
    : only("boxing") ? "boxing coach"
    : "personal trainer";
  const where = t.city ? ` in ${t.city}` : t.online ? " (online)" : "";
  let title = `${t.name}: ${role}${where}`;
  if (role === "personal trainer") {
    const focus = [...t.styles, ...t.goals]
      .filter((x) => !VAGUE.has(x))
      .slice(0, 2)
      .map((x) => FOCUS_WORDS[x] ?? [...TRAINING_STYLES, ...FITNESS_GOALS].find((o) => o.slug === x)?.name.toLowerCase())
      .filter((x): x is string => !!x);
    const withFocus = `${title}${focus.length ? ` for ${focus.join(" and ")}` : ""}`;
    if (focus.length && withFocus.length <= 62) title = withFocus;
  }
  return title;
}

/** LocalBusiness data for Google: only facts shown on the page, and reviews only when real ones exist. */
function businessData(t: Trainer) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": abs(`/trainers/${t.slug}#business`),
    name: t.business_name || t.name,
    url: abs(`/trainers/${t.slug}`),
    ...(t.headline ? { description: t.headline } : {}),
    address: {
      "@type": "PostalAddress",
      ...(t.city ? { addressLocality: t.city } : {}),
      ...(t.region ? { addressRegion: t.region } : {}),
      addressCountry: "GB",
    },
    ...(t.online ? { areaServed: { "@type": "Country", name: "United Kingdom" } } : t.city ? { areaServed: t.city } : {}),
    ...(t.phone ? { telephone: t.phone } : {}),
    ...(t.website ? { sameAs: [t.website] } : {}),
    knowsAbout: [...t.styles.map((s) => nameFor(TRAINING_STYLES, s)), ...t.goals.map((g) => nameFor(FITNESS_GOALS, g))],
    ...(t.review_count > 0 && t.rating_avg != null
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: t.rating_avg, reviewCount: t.review_count, bestRating: 5, worstRating: 1 },
          review: t.reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.author_name },
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            ...(r.body ? { reviewBody: r.body } : {}),
            datePublished: r.created_at.slice(0, 10),
          })),
        }
      : {}),
  };
}

const miles = (m: number) => (m < 1 ? "under a mile" : `${Math.round(m)} ${Math.round(m) === 1 ? "mile" : "miles"}`);
const milesAway = (m: number) => (m < 1 ? "under a mile away" : `${m < 10 ? m.toFixed(1) : Math.round(m)} miles away`);

/**
 * "Training near ...": facts about where this trainer is, worked out from their map point, the other listings and
 * parkrun's event list. Most profiles have a short bio, so this is what makes each page say something no other page
 * does, and every sentence is true for this trainer.
 */
function localPicture(
  t: Trainer,
  home: { city: (typeof CITIES)[number]; miles: number },
  close: number,
  sameStyle: number,
  parkruns: ReturnType<typeof parkrunsNear>,
) {
  const style = t.styles[0];
  const styleName = style ? topicLower(nameFor(TRAINING_STYLES, style)) : null;
  const place = t.city?.trim() || home.city.name;
  const district = t.postcode_district?.trim().toUpperCase();
  const base = `${place}${district ? ` (${district})` : ""}`;
  const inTown = place.toLowerCase() === home.city.name.toLowerCase();
  const runs = parkruns?.closest.length ? parkruns.closest.slice(0, 2) : parkruns?.nearest ? [parkruns.nearest] : [];
  const rows: (Row & { topic?: string })[] = [
    { label: "Based in", value: base },
    {
      label: inTown ? `Distance from ${home.city.name} centre` : `Nearest town we cover: ${home.city.name}`,
      value: miles(home.miles),
      href: `/locations/${home.city.slug}`,
    },
    { label: "Other trainers listed within 3 miles", value: close, href: `/locations/${home.city.slug}` },
    ...(style && styleName ? [{ label: `Others teaching ${styleName} within ${TOWN_RADIUS} miles`, value: sameStyle, topic: style }] : []),
    ...runs.map((r) => ({ label: r.event.name, value: miles(r.miles), href: parkrunUrl(r.event) })),
  ];
  const teach = (n: number) => (n === 1 ? "teaches" : "teach");
  const text = [
    inTown
      ? `${t.name} is based in ${base}, ${home.miles < 1 ? "close to the town centre" : `about ${miles(home.miles)} from the centre`}.`
      : `${t.name} is based in ${base}, about ${miles(home.miles)} from ${home.city.name}, the nearest town we cover.`,
    close
      ? `We list ${close} other independent ${close === 1 ? "trainer" : "trainers"} within 3 miles${styleName && sameStyle ? `, and ${sameStyle} within ${TOWN_RADIUS} miles who also ${teach(sameStyle)} ${styleName}` : ""}.`
      : `No other trainer we list is based within 3 miles${styleName && sameStyle ? `; ${sameStyle} within ${TOWN_RADIUS} miles also ${teach(sameStyle)} ${styleName}` : ""}.`,
    runs[0] ? `The nearest parkrun is ${runs[0].event.name}, ${miles(runs[0].miles)} away.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return { place, rows, text };
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="display mb-4 text-3xl [overflow-wrap:anywhere]">{children}</h2>;
}

export default async function TrainerPage({ params }: Props) {
  const admin = await isAdmin();
  const t = await getTrainer((await params).slug, admin);
  if (!t) {
    // A removed listing: send old links to its town page rather than an error. Slugs end with the town, e.g. "-leeds".
    const slug = (await params).slug;
    const town = [...CITIES].sort((a, b) => b.slug.length - a.slug.length).find((c) => slug.endsWith(`-${c.slug}`));
    if (town) permanentRedirect(`/locations/${town.slug}`);
    notFound();
  }
  // Where they are on the map, and the covered town nearest to it. A trainer whose own town name isn't a town we
  // cover ("Bramhall") still belongs to their nearest town page, for breadcrumbs and "nearby" links.
  const point = pointOf((t as Trainer & { location?: unknown }).location);
  const home = point ? nearestTown(point) : undefined;
  const town = townFor(t.city) ?? home?.city;
  // Paying trainers (£10 a month) get the extras ed has added. Free listings never change.
  const paid = t.is_paid ? await (admin ? getPaidProfile : cachedPaidProfile)(t.id) : null;
  // Rostra subscribers: a "Book a session" link to their Rostra page, where clients can see times and request one.
  const rostra = paid ? await cachedRostraLink(t.id) : null;
  // A paying trainer's page doesn't list rival trainers nearby. Distances are measured from the trainer when we know
  // where they are, so the list really is the closest trainers to them.
  const centre = point ?? town;
  const local = point && !t.is_paid;
  const style = t.styles[0];
  const [stats, near, events, within3, sameStyle] = await Promise.all([
    town ? allTownStats() : null,
    centre && !t.is_paid ? cachedSearch({ lat: centre.lat, lng: centre.lng, radius: TOWN_RADIUS }) : null,
    local ? ukParkruns() : [],
    // Counts include this trainer, so one is taken off below.
    local ? cachedSearch({ lat: point.lat, lng: point.lng, radius: 3 }).then((r) => r.total) : 0,
    local && style ? cachedSearch({ lat: point.lat, lng: point.lng, radius: TOWN_RADIUS, styles: [style] }) : null,
  ]);
  // Other trainers near the same town, ones sharing a style first, for people comparing options.
  const shared = (o: { styles: string[] }) => o.styles.filter((s) => t.styles.includes(s)).length;
  const nearby = (near?.trainers ?? [])
    .filter((o) => o.slug !== t.slug)
    .map((o, i) => ({ o, i }))
    .sort((a, b) => shared(b.o) - shared(a.o) || a.i - b.i)
    .map(({ o }) => o);
  // The three closest matches go near the top of a free profile, the next six at the end of the page.
  const matching = sameStyle
    ? sameStyle.trainers
        .filter((o) => o.slug !== t.slug)
        .map((o, i) => ({ o, i }))
        .sort((a, b) => shared(b.o) - shared(a.o) || a.i - b.i)
        .map(({ o }) => o)
    : nearby.filter((o) => shared(o) > 0);
  const similar = matching.length >= 2 ? matching.slice(0, 3) : [];
  const others = nearby.filter((o) => !similar.some((x) => x.slug === o.slug)).slice(0, 6);
  const picture = local ? localPicture(t, home!, Math.max(0, within3 - 1), Math.max(0, (sameStyle?.total ?? 0) - 1), parkrunsNear(point, events)) : null;
  // Specialism links go to this trainer's town page for it when that page exists, otherwise the UK-wide page.
  const topicHref = (slug: string) =>
    town && townTopicIndexable(stats?.[town.slug], slug) ? `/locations/${town.slug}/${slug}` : `/specialisms/${slug}`;
  // The similar list is headed and linked by the specialism all three share, or by the town when they don't share one.
  const common = t.styles.find((x) => similar.every((o) => o.styles.includes(x)) && town && townTopicIndexable(stats?.[town.slug], x));
  const commonPeople = common ? lowerFirst(topicBySlug(common)!.people) : "trainers";
  const similarHeading = `Similar ${commonPeople} near ${town?.name}`;
  const similarPeople = `${commonPeople} in ${town?.name}`;
  const similarHref = common ? topicHref(common) : `/locations/${town?.slug}`;
  // Sole traders read "Contact Nate"; studios and gyms keep their full name ("Contact Gym 72").
  const isPerson = t.source === "puregym" || (!!t.business_name && t.business_name !== t.name && !/^the\s/i.test(t.name));
  // PTs listed from their PureGym trainer page (no site of their own): the button goes to that page.
  const gymProfile = t.source === "puregym" && !!t.website && /(^|\.)puregym\.com\//.test(t.website.replace(/^https?:\/\//, ""));
  const first = softBreaks(isPerson ? t.name.split(" ")[0] : t.name);
  // Real listings nobody has claimed yet: enquiries would have no one to read them, so send people to the trainer directly.
  const direct = !t.claimed && !t.is_paid;
  const wa = paid?.whatsapp ? (await import("@/lib/paid")).whatsappNumber(paid.whatsapp) : null;
  const about = paid?.about?.trim() || t.bio;
  const checked = t.last_verified_at ? new Date(t.last_verified_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : null;
  const sourceLabel = t.source === "osm" ? "OpenStreetMap and their own website" : t.source === "website" ? "their own website" : t.source === "puregym" ? "their PureGym trainer profile" : null;
  const where = [t.city, t.region && t.region !== t.city ? t.region : null].filter(Boolean).join(", ");
  const links = [
    rostra?.active && rostra.booking_url && { label: "Book a session", href: rostra.booking_url, track: "rostra" },
    t.website && !direct && { label: "Website", href: t.website, track: "website" },
    t.instagram && { label: "Instagram", href: `https://instagram.com/${t.instagram.replace(/^@/, "")}`, track: "instagram" },
    t.phone && { label: "Call", href: `tel:${t.phone}`, track: "phone" },
    wa && { label: "WhatsApp", href: `https://wa.me/${wa}`, track: "whatsapp" },
  ].filter(Boolean) as { label: string; href: string; track: string }[];

  // Online trainers link to the online pages for their own specialisms, so those pages are reached from profiles too.
  const onlineCount = t.online ? await onlineCounts() : {};
  const onlineLinks = t.online
    ? [...t.styles, ...t.goals]
        .filter((x) => ONLINE_PAGES[x] && (onlineCount[x] ?? 0) >= ONLINE_MIN)
        .slice(0, 3)
        .map((x) => ({ href: `/online/${x}`, label: ONLINE_PAGES[x].people }))
    : [];
  const reading = articlesForTopics([...t.styles, ...t.goals, ...(t.home_visits ? ["home-visits"] : []), ...(t.online ? ["online"] : [])], 2);

  // The suburb page they fall in (Leeds > Headingley), when it's one Google indexes, so suburb pages are linked from
  // the profiles they list (Dec 2026: suburb pages sat at position 52 with few links in).
  const areaStats = point && town && AREAS.some((a) => a.city === town.slug) ? await allAreaStats() : null;
  const area = areaStats && point && town
    ? AREAS.filter((a) => a.city === town.slug && areaIndexable(areaStats[areaKey(a)]))
        .map((a) => ({ a, d: milesBetween(point, a) }))
        .filter((x) => x.d <= AREA_RADIUS)
        .sort((x, y) => x.d - y.d)[0]?.a
    : undefined;
  const crumbs = [
    ...(town
      ? [
          { name: town.county, href: `/counties/${countySlug(town.county)}` },
          { name: town.name, href: `/locations/${town.slug}` },
          ...(area ? [{ name: area.name, href: `/locations/${town.slug}/${area.slug}` }] : []),
        ]
      : [{ name: "Trainers", href: "/trainers" }]),
    { name: t.name, href: `/trainers/${t.slug}` },
  ];

  // Paying trainers get their own page design (components/paid). Everything below the `if` is the free listing, unchanged.
  if (paid) {
    return (
      <>
        {t.status !== "published" && (
          <p className="sticky top-0 z-40 bg-ink px-4 py-2 text-center text-sm font-semibold text-paper">
            Hidden listing: only you can see this, because you’re logged in to admin.{" "}
            <Link href={`/admin/paid/${t.slug}`} className="underline">Edit this page</Link>
          </p>
        )}
        <PaidLayout
          t={t}
          paid={paid}
          town={town}
          first={first}
          crumbs={crumbs}
          nameClass={nameSize(t.name)}
          sinceYear={t.years_experience != null ? EXPERIENCE_BASE_YEAR - t.years_experience : null}
          links={links}
          reading={
            <section className="border-t border-line bg-soft">
              <div className="mx-auto max-w-7xl px-4 py-10">
                <h2 className="display text-2xl">Before you get in touch</h2>
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {reading.map((g) => <ArticleCard key={g.slug} g={g} />)}
                </div>
              </div>
            </section>
          }
        />
        <JsonLd data={businessData(t)} />
        <div className="sticky bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
          {first !== softBreaks(t.name) && <span className="min-w-0 truncate text-sm font-semibold">{t.name}</span>}
          <a href="#contact" data-track="contact_button" className="btn ml-auto">Contact {first}</a>
        </div>
      </>
    );
  }

  return (
    <>
      {t.status !== "published" && (
        <p className="sticky top-0 z-40 bg-ink px-4 py-2 text-center text-sm font-semibold text-paper">
          Hidden listing: only you can see this, because you’re logged in to admin.{" "}
          <Link href={`/admin/paid/${t.slug}`} className="underline">Edit this page</Link>
        </p>
      )}
      {/* Hero */}
      <section className="bg-soft text-ink">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-4 py-8 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:items-end md:py-14">
          <div className="relative">
            <Avatar t={t} size="hero" className="aspect-square w-full rounded-3xl md:aspect-[4/5]" />
          </div>
          <div className="flex flex-col gap-5">
            <Breadcrumbs items={crumbs} />
            <div>
              <h1 className={`display [overflow-wrap:anywhere] ${nameSize(t.name)}`}>{softBreaks(t.name)}</h1>
              <p className="mt-3 text-lg text-muted">{where || "UK"}{t.online && " · Online coaching UK-wide"}</p>
            </div>
            {t.review_count > 0 && t.rating_avg != null && (
              <a href="#reviews" className="flex items-center gap-2 text-sm">
                <Stars value={t.rating_avg} size="text-xl" />
                <span className="font-bold">{t.rating_avg.toFixed(1)}</span>
                <span className="text-muted underline">{t.review_count} reviews</span>
              </a>
            )}
            {t.headline && <p className="max-w-xl text-xl font-semibold">{t.headline}</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {t.styles.map((s) => <span key={s} className="chip-ink">{nameFor(TRAINING_STYLES, s)}</span>)}
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <a href="#contact" data-track="contact_button" className="btn">Contact {first}</a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-12">
          {about && (
            <section>
              <H2>About {first}</H2>
              <p className="whitespace-pre-line text-base leading-relaxed">{about}</p>
            </section>
          )}

          {/* People landing from Google mostly left after one page (171 of 194, Dec 2026), and the list of other trainers
              was at the very bottom. The closest matches now sit under the write-up, with the rest still at the end. */}
          {similar.length > 0 && town && (
            <section aria-labelledby="similar">
              <h2 id="similar" className="display mb-1 text-2xl">{similarHeading}</h2>
              <ul>
                {similar.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/trainers/${o.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-3 hover:border-accent">
                      <span className="min-w-0">
                        <span className="font-semibold [overflow-wrap:anywhere] group-hover:text-accent">{o.name}</span>
                        {o.headline && <span className="block text-sm text-muted">{o.headline}</span>}
                      </span>
                      <span className="shrink-0 text-sm text-muted">{point && o.distance_miles != null ? milesAway(o.distance_miles) : o.city}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={similarHref} className="btn-ghost mt-4 inline-block text-sm">Compare all {similarPeople}</Link>
            </section>
          )}

          <section>
            <H2>Specialisms</H2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="eyebrow mb-2 text-muted">Training styles</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {t.styles.map((s) => <Link key={s} href={topicHref(s)} className="chip-ink">{nameFor(TRAINING_STYLES, s)}</Link>)}
                </div>
              </div>
              <div>
                <p className="eyebrow mb-2 text-muted">Helps you with</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {t.goals.map((g) => <Link key={g} href={topicHref(g)} className="chip text-muted">{nameFor(FITNESS_GOALS, g)}</Link>)}
                </div>
              </div>
            </div>
          </section>

          {t.sports.length > 0 && (
            <section>
              <H2>Sports &amp; hobbies</H2>
              <div className="grid gap-x-8 sm:grid-cols-2">
                {t.sports.map((s) => (
                  <Link key={s} href={`/trainers?sport=${s}`} className="group flex items-center justify-between border-b border-line py-3 font-semibold hover:border-accent hover:text-accent">
                    {nameFor(SPORTS, s)}
                    <Arrow className="h-3.5 w-3.5 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section>
            <H2>How they train</H2>
            <dl className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-3">
              {([
                ["In person", t.in_person],
                ["Online", t.online],
                ["Home visits", t.home_visits],
              ] as const).map(([label, on]) => (
                <div key={label} className="bg-paper p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
                  <dd className={`mt-1 font-semibold ${on ? "text-ink" : "text-muted"}`}>{on ? "Yes" : "No"}</dd>
                </div>
              ))}
            </dl>
            {onlineLinks.length > 0 && (
              <p className="mt-4 text-sm text-muted">
                More online coaching:{" "}
                {onlineLinks.map((l, i) => (
                  <span key={l.href}>
                    {i > 0 && ", "}
                    <Link href={l.href} className="underline decoration-line underline-offset-2 hover:text-accent">{l.label}</Link>
                  </span>
                ))}
                .
              </p>
            )}
          </section>

          {picture && (
            <section>
              <H2>Training near {picture.place}</H2>
              <p className="max-w-2xl text-base leading-relaxed">{picture.text}</p>
              <Rows rows={picture.rows.map((r) => (r.topic ? { ...r, href: topicHref(r.topic) } : r))} />
            </section>
          )}

          {(t.qualifications.length > 0 || t.years_experience != null) && (
            <section>
              <H2>Qualifications</H2>
              <ul className="flex flex-col gap-2">
                {t.years_experience != null && <li className="border-l-2 border-accent pl-3 font-semibold">Training clients since {EXPERIENCE_BASE_YEAR - t.years_experience}</li>}
                {t.qualifications.map((q) => <li key={q} className="border-l-2 border-line pl-3">{q}</li>)}
              </ul>
            </section>
          )}

          {t.reviews.length > 0 ? (
            <section id="reviews" className="scroll-mt-24">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <H2>Reviews</H2>
                {t.rating_avg != null && (
                  <p className="mb-4 flex items-center gap-2"><Stars value={t.rating_avg} size="text-lg" /> <strong>{t.rating_avg.toFixed(1)}</strong> from {t.review_count}</p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {t.reviews.map((r) => (
                  <figure key={r.id} className="bg-soft p-5">
                    <Stars value={r.rating} />
                    {r.body && <blockquote className="mt-2 text-sm leading-relaxed">“{r.body}”</blockquote>}
                    <figcaption className="mt-3 text-xs font-semibold text-muted">{r.author_name}</figcaption>
                  </figure>
                ))}
              </div>
              <details className="mt-6 border border-line p-5">
                <summary className="cursor-pointer font-semibold">Write a review</summary>
                <div className="mt-4"><ReviewForm slug={t.slug} firstName={first} /></div>
              </details>
            </section>
          ) : (
            /* No reviews yet: no empty "Reviews" section, just a quiet way to leave the first one. */
            <details id="reviews" className="scroll-mt-24 border-t border-line pt-5">
              <summary className="cursor-pointer font-semibold">Trained with {first}? Write a review</summary>
              <div className="mt-4"><ReviewForm slug={t.slug} firstName={first} /></div>
            </details>
          )}
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start" id="contact">
          <div className="scroll-mt-24 bg-soft p-6">
            <p className="display text-2xl [overflow-wrap:anywhere] sm:text-3xl">Contact {first}</p>
            <p className="mb-4 mt-2 text-sm text-muted">
              Ask {first} about prices and availability.
            </p>
            {direct ? (
              <>
                <p className="mb-4 text-sm">Get in touch with {first} directly through {gymProfile ? "their PureGym trainer profile" : "their website"}.</p>
                {t.website && <a href={t.website} target="_blank" rel="nofollow noopener" data-track="website" className="btn">{gymProfile ? `View ${first}’s gym profile` : `Visit ${first}’s website`}</a>}
              </>
            ) : (
              <EnquiryForm slug={t.slug} firstName={first} />
            )}
            {links.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                {links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="nofollow noopener" data-track={l.track} className="btn-ghost text-sm">{l.label}</a>)}
              </div>
            )}
          </div>
          {/* A paying trainer's page carries no adverts for our own plans. */}
          {!t.is_paid && <ShopProfileCard goals={t.goals} styles={t.styles} />}
          {direct && sourceLabel && (
            <p className="mt-4 px-2 text-xs text-muted">
              Details from {sourceLabel}{t.source === "osm" && " (© OpenStreetMap contributors, ODbL)"}{checked && `, checked ${checked}`}.{" "}
              <Link href="/how-we-list" className="underline hover:text-ink">How we check listings</Link>.
            </p>
          )}
          {!t.is_paid && <p className="mt-4 px-2 text-xs text-muted">
            Is this your listing?{" "}
            <Link href={`/register?listing=${t.slug}`} rel="nofollow" className="font-semibold text-ink underline hover:text-accent">Upgrade it to a full profile</Link> with your photos, video, reviews and prices, or{" "}
            <Link href={`/remove?listing=${t.slug}`} className="underline hover:text-ink">request removal or a correction</Link>.
            {town && <>{" "}<Link href={`/tools/local-trainer-market#${town.slug}`} className="underline hover:text-ink">See how many trainers work around {town.name}</Link>.</>}
            {" "}Run your own PT business? <a href={ROSTRA_URL} className="underline hover:text-ink">Rostra does your bookings, payments and client records</a>.
          </p>}
          <details id="badge" className="mt-3 scroll-mt-24 px-2 text-xs text-muted">
            <summary className="cursor-pointer underline hover:text-ink">Add a “Find me on {SITE_NAME}” badge to your website</summary>
            <p className="mt-3">Paste one of these into your site. The badge links people straight to this page.</p>
            {(["light", "dark"] as const).map((theme) => {
              const src = abs(theme === "dark" ? "/badge.svg?theme=dark" : "/badge.svg");
              return (
                <div key={theme} className="mt-3">
                  <p className="eyebrow text-muted">{theme === "dark" ? "For dark websites" : "For light websites"}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={theme === "dark" ? "/badge.svg?theme=dark" : "/badge.svg"} alt={`Find me on ${SITE_NAME}`} height={44} className="mt-2" />
                  <textarea
                    readOnly
                    rows={3}
                    aria-label={`${theme === "dark" ? "Dark" : "Light"} badge code to copy`}
                    className="mt-2 w-full border border-line bg-paper p-2 font-mono text-[11px] text-ink"
                    defaultValue={`<a href="${abs(`/trainers/${t.slug}`)}"><img src="${src}" alt="Find me on ${SITE_NAME}" height="44"></a>`}
                  />
                </div>
              );
            })}
          </details>
          {/* Outreach emails link to /trainers/<slug>#badge: open the badge code straight away. */}
          <script dangerouslySetInnerHTML={{ __html: "if(location.hash==='#badge'){var b=document.getElementById('badge');if(b){b.open=true;var go=function(){setTimeout(function(){b.scrollIntoView({block:'center'})},150)};document.readyState==='complete'?go():addEventListener('load',go)}}" }} />
        </aside>
      </div>

      {town && !t.is_paid && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="display text-2xl">Other independent trainers near {town.name}</h2>
              <Link href={`/locations/${town.slug}`} className="btn-ghost">See all trainers in {town.name}</Link>
            </div>
            {others.length > 0 && (
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/trainers/${o.slug}`} className="block border border-line p-4 hover:border-ink">
                      <span className="font-semibold">{o.name}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {[o.city, o.styles.slice(0, 2).map((s) => nameFor(TRAINING_STYLES, s)).join(", "), point && o.distance_miles != null && milesAway(o.distance_miles)].filter(Boolean).join(" · ")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
      <section className="border-t border-line bg-soft">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <h2 className="display text-2xl">Before you get in touch</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {reading.map((g) => <ArticleCard key={g.slug} g={g} />)}
          </div>
        </div>
      </section>
      <JsonLd data={businessData(t)} />

      {/* Mobile sticky contact bar */}
      <div className="sticky bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        {/* A business's button already carries its full name, so only show the name beside a person's first name. */}
        {first !== softBreaks(t.name) && <span className="min-w-0 truncate text-sm font-semibold">{t.name}</span>}
        <a href="#contact" data-track="contact_button" className="btn ml-auto">Contact {first}</a>
      </div>
    </>
  );
}
