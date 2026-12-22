import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LEGAL } from "@/lib/legal";
import { chartsFor } from "@/lib/charts";
import { abs, SITE_NAME } from "@/lib/site";
import {
  APS_2025, BIG_CITIES, CENSUS_AREAS, DIRECTORY_SNAPSHOT as D, EW, EW_PER10K, FITNESS_DATA_PATH, REGIONS,
  pct, plainName, townFor, type CensusArea,
} from "@/lib/fitness-census";

const top = CENSUS_AREAS[0];
const bottom = CENSUS_AREAS[CENSUS_AREAS.length - 1];
const gap = Math.round((top.per10k / bottom.per10k) * 10) / 10;
const CSV = "/press/localpt-fitness-workers-by-area-census-2021.csv";
const census = chartsFor(FITNESS_DATA_PATH)[0];
// The census chart's alt text only uses the census figures, so it needs none of our listing data.
const chartAltData = { counties: [], topics: [], total: 0, updated: "" };

export const metadata: Metadata = {
  // Ranks about 6 for "how many personal trainers are there in the uk", so the title now carries the answer.
  title: `How many personal trainers are in the UK? ${APS_2025.instructors.toLocaleString("en-GB")} fitness instructors`,
  description: `About ${APS_2025.instructors.toLocaleString("en-GB")} fitness instructors work in the UK (ONS, 2025). ${plainName(top.name)} has ${top.per10k} sports and fitness workers per 10,000 residents, more than twice the England and Wales average and ${gap} times ${plainName(bottom.name)}. Full ranking of ${CENSUS_AREAS.length} council areas, sources and method.`,
  alternates: { canonical: FITNESS_DATA_PATH },
};

const n = (x: number) => x.toLocaleString("en-GB");

function AreaName({ a }: { a: CensusArea }) {
  const town = townFor(a);
  const name = plainName(a.name);
  return town ? <Link href={`/locations/${town.slug}`} className="underline decoration-line underline-offset-4 hover:text-accent">{name}</Link> : <>{name}</>;
}

function RankTable({ rows, caption }: { rows: CensusArea[]; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[30rem] border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink text-xs uppercase tracking-wider text-muted">
            <th scope="col" className="py-2 pr-3 font-semibold">Rank</th>
            <th scope="col" className="py-2 pr-3 font-semibold">Area</th>
            <th scope="col" className="py-2 pr-3 text-right font-semibold">Workers</th>
            <th scope="col" className="py-2 pr-3 text-right font-semibold">Residents</th>
            <th scope="col" className="py-2 text-right font-semibold">Per 10,000</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.code} className="border-b border-line">
              <td className="py-2 pr-3 tabular-nums text-muted">{a.rank}</td>
              <td className="py-2 pr-3"><AreaName a={a} /></td>
              <td className="py-2 pr-3 text-right tabular-nums">{n(a.workers)}</td>
              <td className="py-2 pr-3 text-right tabular-nums">{n(a.residents)}</td>
              <td className="py-2 text-right font-semibold tabular-nums">{a.per10k.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="display border-b border-ink pb-3 text-2xl sm:text-3xl">{title}</h2>
      <div className="mt-5 space-y-4 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

export default function FitnessWorkersData() {
  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Sports and fitness workers per 10,000 residents, England and Wales council areas (Census 2021)",
    description: `Ranking of ${CENSUS_AREAS.length} council areas by residents working in sports and fitness occupations (SOC 2020 minor group 343), per 10,000 usual residents.`,
    url: abs(FITNESS_DATA_PATH),
    license: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/",
    creator: { "@type": "Organization", name: SITE_NAME, url: abs("/") },
    isBasedOn: "https://www.nomisweb.co.uk/sources/census_2021_ts",
    distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: abs(CSV) },
    spatialCoverage: "England and Wales",
    temporalCoverage: "2021-03-21",
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <JsonLd data={dataset} />
      <Breadcrumbs items={[{ name: "Fitness workers by area", href: FITNESS_DATA_PATH }]} className="mb-6" />
      <p className="eyebrow text-accent">Data · Census 2021</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Where England and Wales’s fitness workers live</h1>
      <p className="mt-5 text-xl leading-relaxed text-muted">
        {plainName(top.name)} in Surrey has {top.per10k} sports and fitness workers for every 10,000 residents. That is more
        than twice the England and Wales average of {EW_PER10K}, and {gap} times the rate in {plainName(bottom.name)}.
      </p>
      <p className="mt-4 text-sm text-muted">
        Published {D.date} by {SITE_NAME}. Free to use with a credit to {SITE_NAME} and a link to this page.{" "}
        <a href={CSV} download className="font-semibold text-ink underline decoration-accent decoration-[3px] underline-offset-4">Download the full table (CSV)</a>
      </p>

      <Section title="The headlines">
        <ul className="divide-y divide-line border-y border-line">
          {[
            `${n(EW.workers)} people in England and Wales were working in sports and fitness jobs on census day 2021: personal trainers, fitness and Pilates instructors, coaches and sports players.`,
            `Nine of the ten areas with the most, for their size, are in the south of England, and five of those are in Surrey. The top ten: ${CENSUS_AREAS.slice(0, 10).map((a) => plainName(a.name)).join(", ")}.`,
            `Among the biggest cities, ${plainName(BIG_CITIES[0].name)} leads with ${BIG_CITIES[0].per10k} per 10,000 people and ${plainName(BIG_CITIES[BIG_CITIES.length - 1].name)} is last with ${BIG_CITIES[BIG_CITIES.length - 1].per10k}.`,
            `The South East has the highest rate of any region (${REGIONS[0].per10k}) and the North East the lowest (${REGIONS[REGIONS.length - 1].per10k}).`,
            `Most fitness instructors work for themselves. Of about ${n(APS_2025.instructors)} fitness and wellbeing instructors in the UK in 2025, about ${pct(APS_2025.selfEmployed, APS_2025.instructors)}% were self-employed and about ${pct(APS_2025.women, APS_2025.instructors)}% were women (ONS Annual Population Survey).`,
          ].map((t) => <li key={t} className="py-4">{t}</li>)}
        </ul>
      </Section>

      <Section title="Top 20 areas">
        <p>Sports and fitness workers living in each council area, per 10,000 residents. Areas with a LocalPT town page are linked.</p>
        <figure className="max-w-3xl">
          {/* A real PNG with a descriptive file name, so it can be found in image search and reused with credit. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/charts/${census.file}`} alt={census.alt(chartAltData)} width={census.width} height={census.height} loading="lazy" decoding="async" className="h-auto w-full border border-line" />
          <figcaption className="mt-2 flex flex-wrap justify-between gap-3 text-base text-muted">
            <span>{census.title}. Free to use with a credit to {SITE_NAME}.</span>
            <a href={`/charts/${census.file}`} download className="font-semibold text-ink underline hover:text-accent">Download the chart</a>
          </figcaption>
        </figure>
        <RankTable rows={CENSUS_AREAS.slice(0, 20)} caption="Top 20 council areas" />
      </Section>

      <Section title="The big cities">
        <RankTable rows={BIG_CITIES} caption="England's core cities and Cardiff" />
        <p className="text-base text-muted">Rank is out of {CENSUS_AREAS.length} council areas in England and Wales.</p>
      </Section>

      <Section title="Regions and Wales">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[22rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink text-xs uppercase tracking-wider text-muted">
                <th scope="col" className="py-2 pr-3 font-semibold">Region</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">Workers</th>
                <th scope="col" className="py-2 text-right font-semibold">Per 10,000</th>
              </tr>
            </thead>
            <tbody>
              {REGIONS.map((r) => (
                <tr key={r.name} className="border-b border-line">
                  <td className="py-2 pr-3">{r.name}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{n(r.workers)}</td>
                  <td className="py-2 text-right font-semibold tabular-nums">{r.per10k.toFixed(1)}</td>
                </tr>
              ))}
              <tr className="border-b border-ink">
                <td className="py-2 pr-3 font-semibold">England and Wales</td>
                <td className="py-2 pr-3 text-right tabular-nums">{n(EW.workers)}</td>
                <td className="py-2 text-right font-semibold tabular-nums">{EW_PER10K.toFixed(1)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title={`All ${CENSUS_AREAS.length} areas`}>
        <details className="group border-y border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold">
            <span>Show the full ranking</span>
            <span aria-hidden className="text-muted group-open:rotate-45 transition">+</span>
          </summary>
          <div className="pb-4"><RankTable rows={CENSUS_AREAS} caption="All council areas" /></div>
        </details>
      </Section>

      <Section title="What LocalPT’s own listings show">
        <p>
          On {D.date} LocalPT listed {n(D.trainers)} independent trainers across the UK: self-employed personal trainers,
          Pilates instructors and small studios. Their own websites say:
        </p>
        <ul className="divide-y divide-line border-y border-line">
          <li className="flex justify-between gap-4 py-3"><span>Offer strength training</span><span className="font-semibold tabular-nums">{pct(D.strength, D.trainers)}%</span></li>
          <li className="flex justify-between gap-4 py-3"><span>Teach or use Pilates</span><span className="font-semibold tabular-nums">{pct(D.pilates, D.trainers)}%</span></li>
          <li className="flex justify-between gap-4 py-3"><span>Help with injury rehab</span><span className="font-semibold tabular-nums">{pct(D.rehab, D.trainers)}%</span></li>
          <li className="flex justify-between gap-4 py-3"><span>Coach online as well</span><span className="font-semibold tabular-nums">{pct(D.online, D.trainers)}%</span></li>
          <li className="flex justify-between gap-4 py-3"><span>Work with older adults</span><span className="font-semibold tabular-nums">{pct(D.olderAdults, D.trainers)}%</span></li>
          <li className="flex justify-between gap-4 py-3"><span>Offer pre or postnatal training</span><span className="font-semibold tabular-nums">{pct(D.prePostNatal, D.trainers)}%</span></li>
          <li className="flex justify-between gap-4 py-3"><span>Come to your home</span><span className="font-semibold tabular-nums">{pct(D.homeVisits, D.trainers)}%</span></li>
        </ul>
        <p className="text-base text-muted">
          These are the trainers LocalPT lists, not every trainer in the UK, so quote them as “of the independent trainers
          listed on LocalPT”. How many we list in a town says more about where we have searched than where trainers are, so we
          use the census, not our own counts, to compare places.
        </p>
      </Section>

      <Section title="Method and sources">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Workers:</strong> Census 2021 table TS064 (occupation, minor groups), group 343 “Sports and fitness
            occupations”, by council area as of April 2023. The group covers sports players (SOC 3431), sports coaches,
            instructors and officials (3432) and fitness and wellbeing instructors (3433), which includes personal trainers
            and Pilates instructors. It counts people aged 16 and over in work in the week before census day, 21 March 2021, by
            where they <em>live</em>, not where they work.
          </li>
          <li><strong>Residents:</strong> Census 2021 table TS001, all usual residents, same areas and date.</li>
          <li>
            <strong>Rate:</strong> workers divided by usual residents, times 10,000, rounded to one decimal place. We left out
            the City of London and the Isles of Scilly, which each have fewer than 10,000 residents.
          </li>
          <li>
            <strong>Self-employment:</strong> ONS Annual Population Survey, January to December 2025, SOC 2020 unit group 3433,
            United Kingdom (Nomis dataset NM_218_1). It is a survey, so the total of {n(APS_2025.instructors)} has a margin of
            about ±{n(APS_2025.ci)}; we round shares to the nearest whole per cent.
          </li>
          <li>
            <strong>Not covered:</strong> Scotland and Northern Ireland run their own censuses, so the area ranking covers
            England and Wales only. Census 2021 was taken during the pandemic, when many people were on furlough, so ONS
            advises care when using its occupation figures.
          </li>
          <li>
            Census figures are from the Office for National Statistics via{" "}
            <a href="https://www.nomisweb.co.uk/sources/census_2021_ts" className="underline underline-offset-4" rel="noopener">Nomis</a>.
            Contains public sector information licensed under the Open Government Licence v3.0. Every number on this page is in
            the CSV linked above, so it can be checked.
          </li>
        </ul>
      </Section>

      <Section title="Press enquiries">
        <p>
          For comments, a local breakdown for your area or a list of independent trainers near your readers, email{" "}
          <a href={`mailto:${LEGAL.email}`} className="font-semibold underline decoration-accent decoration-[3px] underline-offset-4">{LEGAL.email}</a>.
        </p>
        <p>
          <Link href="/data/pilates-hotspots" className="font-semibold underline decoration-accent decoration-[3px] underline-offset-4">See the UK’s Pilates hotspots</Link>
        </p>
        <p>
          <Link href="/locations" className="font-semibold underline decoration-accent decoration-[3px] underline-offset-4">Find an independent trainer near you</Link>
        </p>
      </Section>
    </div>
  );
}
