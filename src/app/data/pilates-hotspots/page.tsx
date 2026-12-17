import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { FITNESS_DATA_PATH } from "@/lib/fitness-census";
import { SITE_NAME, abs, ukDate } from "@/lib/site";
import { allTownStats, townIndexable, ukCounts, type TownStats } from "@/lib/stats";
import { CITIES, type City } from "@/lib/taxonomy";

/**
 * A data story built from LocalPT's own listings: where Pilates and reformer Pilates make up the biggest share of
 * independent trainers. Counted live from the directory (refreshed every six hours), so the date on the page is the
 * date of the numbers. Shares use each town's own trainers (those nearest to it), so no trainer counts twice.
 */
export const revalidate = 21600;

const PATH = "/data/pilates-hotspots";
/** Towns need this many trainers of their own to be ranked, so one or two studios can't top the table. */
const MIN_OWN = 25;

type Row = { city: City; own: number; pilates: number; reformer: number; pilatesShare: number; reformerShare: number };

async function load() {
  const [stats, uk] = await Promise.all([allTownStats(), ukCounts()]);
  const rows: Row[] = CITIES.filter((c) => townIndexable(stats[c.slug]) && (stats[c.slug]?.own ?? 0) >= MIN_OWN).map((c) => {
    const s = stats[c.slug] as TownStats;
    const pilates = s.ownTopics.pilates ?? 0;
    const reformer = s.ownTopics["reformer-pilates"] ?? 0;
    return { city: c, own: s.own, pilates, reformer, pilatesShare: pilates / s.own, reformerShare: reformer / s.own };
  });
  const byPilates = [...rows].sort((a, b) => b.pilatesShare - a.pilatesShare || b.own - a.own);
  const byReformer = [...rows].filter((r) => r.reformer > 0).sort((a, b) => b.reformerShare - a.reformerShare || b.own - a.own);
  const byCount = [...rows].sort((a, b) => b.pilates - a.pilates);
  return { uk, rows, byPilates, byReformer, byCount };
}

const pc = (x: number) => `${Math.round(x * 100)}%`;
const n = (x: number) => x.toLocaleString("en-GB");

export async function generateMetadata(): Promise<Metadata> {
  const { byPilates, byReformer } = await load();
  const top = byPilates[0];
  const ref = byReformer[0];
  return {
    title: "Britain's Pilates hotspots: where Pilates instructors cluster, by town",
    description: top
      ? `In ${top.city.name}, ${pc(top.pilatesShare)} of the independent trainers LocalPT lists teach Pilates, the highest share of any large town.${ref ? ` ${ref.city.name} leads for reformer studios.` : ""} Rankings for ${byPilates.length} towns, method and free-to-use data.`
      : "Where Pilates and reformer Pilates make up the biggest share of independent trainers, town by town.",
    alternates: { canonical: PATH },
  };
}

function Table({ rows, value, label }: { rows: Row[]; value: (r: Row) => [number, number]; label: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[28rem] border-collapse text-left">
        <thead>
          <tr className="border-b border-ink text-xs uppercase tracking-wider text-muted">
            <th scope="col" className="py-2 pr-3 font-semibold">Rank</th>
            <th scope="col" className="py-2 pr-3 font-semibold">Town</th>
            <th scope="col" className="py-2 pr-3 text-right font-semibold">Trainers</th>
            <th scope="col" className="py-2 pr-3 text-right font-semibold">{label}</th>
            <th scope="col" className="py-2 text-right font-semibold">Share</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const [count, share] = value(r);
            return (
              <tr key={r.city.slug} className="border-b border-line">
                <td className="py-2 pr-3 tabular-nums text-muted">{i + 1}</td>
                <td className="py-2 pr-3"><Link href={`/locations/${r.city.slug}/pilates`} className="underline decoration-line underline-offset-4 hover:text-accent">{r.city.name}</Link></td>
                <td className="py-2 pr-3 text-right tabular-nums">{n(r.own)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{n(count)}</td>
                <td className="py-2 text-right font-semibold tabular-nums">{pc(share)}</td>
              </tr>
            );
          })}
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

export default async function PilatesHotspots() {
  const { uk, rows, byPilates, byReformer, byCount } = await load();
  const today = ukDate(new Date());
  const top = byPilates[0];
  const bottom = byPilates.at(-1);
  const ukPilates = uk.topics.pilates ?? 0;
  const ukReformer = uk.topics["reformer-pilates"] ?? 0;
  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Pilates and reformer Pilates share of independent trainers by UK town (LocalPT listings)",
    description: `Share of independent trainers listed on ${SITE_NAME} who teach Pilates or run reformer classes, for ${rows.length} UK towns with ${MIN_OWN} or more listed trainers.`,
    url: abs(PATH),
    creator: { "@type": "Organization", name: SITE_NAME, url: abs("/") },
    spatialCoverage: "United Kingdom",
    dateModified: new Date().toISOString(),
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <JsonLd data={dataset} />
      <Breadcrumbs items={[{ name: "Pilates hotspots", href: PATH }]} className="mb-6" />
      <p className="eyebrow text-accent">Data · {SITE_NAME} listings</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Britain’s Pilates hotspots</h1>
      {top && bottom && (
        <p className="mt-5 text-xl leading-relaxed text-muted">
          In {top.city.name}, {pc(top.pilatesShare)} of the independent trainers we list teach Pilates. In {bottom.city.name} it is{" "}
          {pc(bottom.pilatesShare)}. Here is where Pilates, and the reformer machine, has taken hold, town by town.
        </p>
      )}
      <p className="mt-4 text-sm text-muted">
        Numbers as of {today}, counted from {n(uk.total)} listings. Free to use with a credit to {SITE_NAME} and a link to this page.
      </p>

      <Section title="The headlines">
        <ul className="divide-y divide-line border-y border-line">
          {[
            `${n(ukPilates)} of the ${n(uk.total)} independent trainers and studios LocalPT lists across the UK teach Pilates (${pc(ukPilates / uk.total)}), and ${n(ukReformer)} run reformer classes.`,
            top && `${top.city.name} has the highest share of Pilates teachers of the ${rows.length} towns with at least ${MIN_OWN} trainers listed: ${top.pilates} of ${top.own}.`,
            byReformer[0] && `For reformer Pilates, ${byReformer[0].city.name} leads, where ${pc(byReformer[0].reformerShare)} of listed trainers run reformer classes.`,
            byCount[0] && `By sheer numbers, ${byCount[0].city.name} has the most Pilates teachers listed (${n(byCount[0].pilates)}), followed by ${byCount.slice(1, 4).map((r) => `${r.city.name} (${n(r.pilates)})`).join(", ")}.`,
          ].filter(Boolean).map((t) => <li key={t as string} className="py-4">{t}</li>)}
        </ul>
      </Section>

      <Section title="Highest share of Pilates teachers">
        <p>Towns with {MIN_OWN} or more trainers of their own on {SITE_NAME}, ranked by the share who teach Pilates. Each town links to its Pilates page.</p>
        <Table rows={byPilates.slice(0, 20)} value={(r) => [r.pilates, r.pilatesShare]} label="Pilates" />
      </Section>

      {byReformer.length > 0 && (
        <Section title="Reformer Pilates hotspots">
          <p>The same towns, ranked by the share of trainers who run classes on reformer machines.</p>
          <Table rows={byReformer.slice(0, 15)} value={(r) => [r.reformer, r.reformerShare]} label="Reformer" />
        </Section>
      )}

      <Section title={`All ${rows.length} towns`}>
        <details className="group border-y border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold">
            <span>Show the full ranking</span>
            <span aria-hidden className="text-muted transition group-open:rotate-45">+</span>
          </summary>
          <div className="pb-4"><Table rows={byPilates} value={(r) => [r.pilates, r.pilatesShare]} label="Pilates" /></div>
        </details>
      </Section>

      <Section title="How we counted">
        <p>
          {SITE_NAME} lists independent personal trainers, Pilates instructors and small studios across the UK, not big gym chains.
          Each listing records what the trainer’s own website says they teach. Every trainer is counted once, in the town we cover that
          they are nearest to, and only towns with at least {MIN_OWN} trainers of their own are ranked.
        </p>
        <p>
          These are the trainers we list, not every trainer in the country, so please quote them as “of the independent trainers listed
          on {SITE_NAME}”. We have added listings town by town from trainers’ websites and public directories, and in some towns more of
          those sources were Pilates studios, so a high share partly reflects how complete our Pilates listings are there. The numbers update as listings are added, so the date above is the date of these figures. For official
          numbers of fitness workers by council area, see our <Link href={FITNESS_DATA_PATH} className="underline decoration-accent decoration-[3px] underline-offset-4">Census 2021 ranking</Link>.
        </p>
        <p>
          Looking for a class? Start with <Link href="/specialisms/pilates" className="underline decoration-accent decoration-[3px] underline-offset-4">Pilates instructors near you</Link> or{" "}
          <Link href="/specialisms/reformer-pilates" className="underline decoration-accent decoration-[3px] underline-offset-4">reformer studios</Link>.
        </p>
      </Section>
    </div>
  );
}
