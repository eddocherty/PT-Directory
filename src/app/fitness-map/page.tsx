import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { EmbedCode } from "@/components/EmbedCode";
import { FitnessMap } from "@/components/FitnessMap";
import { chartData, chartsFor } from "@/lib/charts";
import { FITNESS_MAP_PATH, MAP_VIEWS, type MapView } from "@/lib/county-stats";
import { allTownStats, townIndexable, COUNTIES } from "@/lib/stats";
import { abs, SITE_NAME } from "@/lib/site";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "UK fitness map: Pilates studios and personal trainers by county",
  description: "A free map of independent personal trainers, Pilates instructors and studios in every UK county, from our own listings. Explore it, or put it on your own site with a credit link.",
  alternates: { canonical: FITNESS_MAP_PATH },
  openGraph: { images: [{ url: `/charts/${MAP_VIEWS.pilates.file}.png`, width: 1200, height: 1360, alt: MAP_VIEWS.pilates.title }] },
};

const n = (x: number) => x.toLocaleString("en-GB");

function embed(file: string, alt: string, w: number, h: number) {
  return `<a href="${abs(FITNESS_MAP_PATH)}"><img src="${abs(`/charts/${file}`)}" alt="${alt.replace(/"/g, "&quot;")}" width="${w}" height="${h}" style="max-width:100%;height:auto" loading="lazy"></a>
<p style="font-size:13px">Map: <a href="${abs(FITNESS_MAP_PATH)}">UK fitness map by ${SITE_NAME}</a></p>`;
}

export default async function FitnessMapPage() {
  const [d, stats] = await Promise.all([chartData(), allTownStats()]);
  const linked = new Set(COUNTIES.filter((c) => c.towns.some((t) => townIndexable(stats[t.slug]))).map((c) => c.slug));
  const counties = d.counties.map((c) => ({ slug: c.slug, name: c.name, lat: c.lat, lng: c.lng, total: c.total, pilates: c.pilates, linked: linked.has(c.slug) }));
  const table = [...d.counties].filter((c) => c.total > 0).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  const total = table.reduce((s, c) => s + c.total, 0);
  const pilates = table.reduce((s, c) => s + c.pilates, 0);
  const charts = chartsFor(FITNESS_MAP_PATH);
  const maps = charts.slice(0, 3);
  const bars = charts.slice(3);
  const mapLabel: Record<string, string> = { [`${MAP_VIEWS.all.file}.png`]: "Everyone listed", [`${MAP_VIEWS.pilates.file}.png`]: "Pilates instructors and studios", [`${MAP_VIEWS.pt.file}.png`]: "Personal trainers" };
  const views: MapView[] = ["all", "pilates", "pt"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Dataset",
          name: "Independent personal trainers and Pilates studios by UK county",
          description: `Counts of independent personal trainers, Pilates instructors and small studios listed on ${SITE_NAME}, by UK county. Each listing counts once, in the county of its nearest town.`,
          url: abs(FITNESS_MAP_PATH),
          creator: { "@type": "Organization", name: SITE_NAME, url: abs("/") },
          spatialCoverage: "United Kingdom",
          image: charts.map((c) => abs(`/charts/${c.file}`)),
        }}
      />
      {charts.map((c) => (
        <JsonLd
          key={c.file}
          data={{
            "@context": "https://schema.org",
            "@type": "ImageObject",
            contentUrl: abs(`/charts/${c.file}`),
            name: c.title,
            description: c.alt(d),
            width: c.width,
            height: c.height,
            creditText: SITE_NAME,
            creator: { "@type": "Organization", name: SITE_NAME },
            copyrightNotice: SITE_NAME,
            acquireLicensePage: abs(`${FITNESS_MAP_PATH}#embed`),
          }}
        />
      ))}
      <Breadcrumbs items={[{ name: "Fitness map", href: FITNESS_MAP_PATH }]} className="mb-6" />
      <h1 className="display max-w-4xl text-4xl sm:text-6xl">UK fitness map: Pilates and personal trainers by county</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        {n(total)} independent trainers and studios, {n(pilates)} of them teaching Pilates, across {table.length} counties. Tap a county to see who’s there.
      </p>

      <div className="mt-10"><FitnessMap counties={counties} /></div>

      <section id="embed" className="mt-20 scroll-mt-24">
        <h2 className="display border-b-2 border-ink pb-3 text-3xl sm:text-4xl">Put this map on your site</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Free for blogs, clubs, councils and local news. Copy the code, paste it into your page, and keep the credit link. The picture updates itself as we add trainers.
        </p>
        <div className="mt-8 grid gap-10 md:grid-cols-3">
          {maps.map((c, i) => (
            <figure key={c.file} className="flex flex-col">
              <a href={`/charts/${c.file}`} className="block border border-line">
                {/* A real image file with a descriptive name, so image search can find it. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/charts/${c.file}`} alt={c.alt(d)} width={c.width} height={c.height} loading="lazy" decoding="async" className="h-auto w-full" />
              </a>
              <figcaption className="mt-3 font-semibold">{mapLabel[c.file]}</figcaption>
              <div className="mt-3"><EmbedCode code={embed(c.file, MAP_VIEWS[views[i]].title, c.width, c.height)} label={`Embed code for the ${mapLabel[c.file].toLowerCase()} map`} /></div>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <h2 className="display border-b-2 border-ink pb-3 text-3xl sm:text-4xl">The numbers in two charts</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          {bars.map((c) => (
            <figure key={c.file}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/charts/${c.file}`} alt={c.alt(d)} width={c.width} height={c.height} loading="lazy" decoding="async" className="h-auto w-full border border-line" />
              <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
                <span className="font-semibold">{c.title}</span>
                <a href={`/charts/${c.file}`} download className="text-sm font-semibold underline hover:text-accent">Download the picture</a>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <h2 className="display border-b-2 border-ink pb-3 text-3xl sm:text-4xl">Every county</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[26rem] border-collapse text-left">
            <caption className="sr-only">Independent trainers and studios listed, by county</caption>
            <thead>
              <tr className="border-b border-ink text-xs uppercase tracking-wider text-muted">
                <th scope="col" className="py-2 pr-3 font-semibold">County</th>
                <th scope="col" className="hidden py-2 pr-3 font-semibold sm:table-cell">Nation</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">Listed</th>
                <th scope="col" className="py-2 text-right font-semibold">Pilates</th>
              </tr>
            </thead>
            <tbody>
              {table.map((c) => (
                <tr key={c.slug} className="border-b border-line">
                  <td className="py-2 pr-3">
                    {linked.has(c.slug) ? <Link href={`/counties/${c.slug}`} className="font-medium hover:text-accent">{c.name}</Link> : c.name}
                  </td>
                  <td className="hidden py-2 pr-3 text-muted sm:table-cell">{c.nation}</td>
                  <td className="py-2 pr-3 text-right font-semibold tabular-nums">{n(c.total)}</td>
                  <td className="py-2 text-right tabular-nums">{n(c.pilates)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="display text-3xl">How we count</h2>
        <dl className="mt-4 border-t border-line">
          <div className="border-b border-line py-4">
            <dt className="font-semibold">What’s included?</dt>
            <dd className="mt-1.5 text-muted">Self-employed personal trainers, Pilates instructors, PT and Pilates studios and small-group coaches listed on {SITE_NAME}. Big gym chains aren’t included, so the map shows independent fitness, not every gym.</dd>
          </div>
          <div className="border-b border-line py-4">
            <dt className="font-semibold">Which county is a trainer in?</dt>
            <dd className="mt-1.5 text-muted">The county of the nearest town we cover, so each listing counts once and the totals add up. Dots sit at the middle of each county’s towns.</dd>
          </div>
          <div className="border-b border-line py-4">
            <dt className="font-semibold">Who counts as Pilates?</dt>
            <dd className="mt-1.5 text-muted">Anyone who lists mat or reformer Pilates. “Personal trainers” is everyone else.</dd>
          </div>
          <div className="border-b border-line py-4">
            <dt className="font-semibold">Is it every trainer in the UK?</dt>
            <dd className="mt-1.5 text-muted">No. It’s everyone we list, and we’re still adding towns, so a small dot can mean we haven’t searched there much yet. Quote it as “trainers listed on {SITE_NAME}”. For a fair comparison between places, see the census figures below.</dd>
          </div>
        </dl>
        <p className="mt-6 text-sm text-muted">Updated {d.updated}. Looking for the wider picture? See <Link href="/data/fitness-workers" className="underline hover:text-ink">fitness workers by area from Census 2021</Link>.</p>
      </section>
    </div>
  );
}
