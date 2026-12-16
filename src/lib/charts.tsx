import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND } from "@/brand";
import { countyCounts, MAP_VIEWS, FITNESS_MAP_PATH, type CountyCount, type MapView } from "./county-stats";
import { CENSUS_AREAS, FITNESS_DATA_PATH, EW_PER10K, plainName } from "./fitness-census";
import { ukCounts } from "./stats";
import { TOPICS } from "./topics";
import { UK_OUTLINE, W as MAP_W, H as MAP_H, x as mapX, y as mapY } from "./uk-outline";

/**
 * Original charts drawn from our own listings (and the Census data we publish), served as real PNG files with
 * descriptive names at /charts/<file>.png. Google Images, Pinterest and bloggers can pick them up, and every chart
 * carries its source and our address. No stock art and nothing generated: just bars, dots and numbers.
 */
export type Chart = { file: string; page: string; title: string; alt: (d: ChartData) => string; width: number; height: number };

const INK = "#111214";
const MUTED = "#6b6b68";
const LINE = "#e1e5ec";
const ACCENT = "#2457c5";
const SOFT = "#f4f6fa";

export type ChartData = { counties: CountyCount[]; topics: { name: string; n: number }[]; total: number; updated: string };

const n = (x: number) => x.toLocaleString("en-GB");
const sum = (list: CountyCount[], v: MapView) => list.reduce((s, c) => s + MAP_VIEWS[v].count(c), 0);
const ranked = (list: CountyCount[], v: MapView) => [...list].filter((c) => MAP_VIEWS[v].count(c) > 0).sort((a, b) => MAP_VIEWS[v].count(b) - MAP_VIEWS[v].count(a) || a.name.localeCompare(b.name));

const mapAlt = (v: MapView) => (d: ChartData) => {
  const top = ranked(d.counties, v).slice(0, 3).map((c) => `${c.name} (${n(MAP_VIEWS[v].count(c))})`);
  return `Map of the UK with a blue dot for each county, sized by the number of ${v === "pilates" ? "Pilates instructors and studios" : v === "pt" ? "independent personal trainers" : "independent trainers and studios"} listed on ${BRAND.name}: ${n(sum(d.counties, v))} in total. Most listed: ${top.join(", ")}.`;
};

export const CHARTS: Chart[] = [
  { file: `${MAP_VIEWS.all.file}.png`, page: FITNESS_MAP_PATH, title: MAP_VIEWS.all.title, alt: mapAlt("all"), width: 1200, height: 1360 },
  { file: `${MAP_VIEWS.pilates.file}.png`, page: FITNESS_MAP_PATH, title: MAP_VIEWS.pilates.title, alt: mapAlt("pilates"), width: 1200, height: 1360 },
  { file: `${MAP_VIEWS.pt.file}.png`, page: FITNESS_MAP_PATH, title: MAP_VIEWS.pt.title, alt: mapAlt("pt"), width: 1200, height: 1360 },
  {
    file: "top-uk-counties-for-pilates.png",
    page: FITNESS_MAP_PATH,
    title: "The UK counties with the most Pilates instructors and studios",
    alt: (d) => `Bar chart of the 15 UK counties with the most Pilates instructors and studios listed on ${BRAND.name}, led by ${ranked(d.counties, "pilates").slice(0, 3).map((c) => `${c.name} (${c.pilates})`).join(", ")}.`,
    width: 1200,
    height: 1120,
  },
  {
    file: "most-common-personal-trainer-specialisms-uk.png",
    page: FITNESS_MAP_PATH,
    title: "What UK personal trainers specialise in",
    alt: (d) => `Bar chart of the most common specialisms among ${n(d.total)} independent UK trainers listed on ${BRAND.name}: ${d.topics.slice(0, 3).map((t) => `${t.name.toLowerCase()} (${n(t.n)})`).join(", ")} lead.`,
    width: 1200,
    height: 1120,
  },
  {
    file: "fitness-workers-per-10000-residents-census-2021.png",
    page: FITNESS_DATA_PATH,
    title: "Where the most fitness workers live: Census 2021",
    alt: () => `Bar chart of the 15 council areas in England and Wales with the most sports and fitness workers per 10,000 residents in Census 2021, led by ${CENSUS_AREAS.slice(0, 3).map((a) => `${plainName(a.name)} (${a.per10k})`).join(", ")}, against an average of ${EW_PER10K}.`,
    width: 1200,
    height: 1120,
  },
];

export const chartByFile = (file: string) => CHARTS.find((c) => c.file === file);
export const chartsFor = (page: string) => CHARTS.filter((c) => c.page === page);

export async function chartData(): Promise<ChartData> {
  const [counties, uk] = await Promise.all([countyCounts().catch(() => [] as CountyCount[]), ukCounts().catch(() => ({ total: 0, online: 0, topics: {} as Record<string, number> }))]);
  const topics = TOPICS.filter((t) => t.kind === "style" || t.kind === "goal")
    .map((t) => ({ name: t.name, n: uk.topics[t.slug] ?? 0 }))
    .filter((t) => t.n > 0)
    .sort((a, b) => b.n - a.n);
  const updated = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Europe/London" });
  return { counties, topics, total: uk.total, updated };
}

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all(
    (["Regular", "Bold"] as const).map(async (w) => ({
      name: "Red Hat Display",
      data: await readFile(join(process.cwd(), "private", "fonts", `RedHatDisplay-${w}.ttf`)),
      weight: (w === "Bold" ? 700 : 400) as 400 | 700,
      style: "normal" as const,
    })),
  ));

function Frame({ eyebrow, title, sub, foot, children }: { eyebrow: string; title: string; sub: string; foot: string; children: React.ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#ffffff", color: INK, fontFamily: "Red Hat Display", padding: "56px 64px 44px" }}>
      <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: ACCENT }}>{eyebrow}</div>
      <div style={{ display: "flex", marginTop: 14, fontSize: 52, fontWeight: 700, letterSpacing: -1.5, lineHeight: 1.05 }}>{title}</div>
      <div style={{ display: "flex", marginTop: 14, fontSize: 26, color: MUTED }}>{sub}</div>
      <div style={{ display: "flex", flex: 1, marginTop: 28, marginBottom: 24 }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: `2px solid ${INK}`, paddingTop: 16, fontSize: 20, color: MUTED }}>
        <div style={{ display: "flex", maxWidth: 820 }}>{foot}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 30, fontWeight: 700, color: INK, letterSpacing: -1 }}>
          {BRAND.wordmark[0]}
          <div style={{ display: "flex", background: ACCENT, color: "#fff", borderRadius: 6, padding: "0 8px", fontSize: 26 }}>{BRAND.wordmark[1]}</div>
        </div>
      </div>
    </div>
  );
}

/** Ruled rows with bars: the site's timetable look, drawn as an image. */
function Bars({ rows, unit }: { rows: { label: string; value: number; text?: string }[]; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", borderTop: `1px solid ${LINE}` }}>
      {rows.map((r, i) => (
        <div key={r.label} style={{ display: "flex", alignItems: "center", height: 46, borderBottom: `1px solid ${LINE}` }}>
          <div style={{ display: "flex", width: 40, fontSize: 20, color: MUTED }}>{i + 1}</div>
          <div style={{ display: "flex", width: 380, fontSize: 25, fontWeight: 700 }}>{r.label}</div>
          <div style={{ display: "flex", flex: 1, height: 22, background: SOFT }}>
            <div style={{ display: "flex", width: `${Math.max(1, (r.value / max) * 100)}%`, height: 22, background: i === 0 ? INK : ACCENT }} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", width: 130, fontSize: 25, fontWeight: 700 }}>{r.text ?? n(r.value)}{unit ?? ""}</div>
        </div>
      ))}
    </div>
  );
}

function MapChart({ d, view }: { d: ChartData; view: MapView }) {
  const v = MAP_VIEWS[view];
  const list = ranked(d.counties, view);
  const max = Math.max(1, ...list.map(v.count));
  const scale = 9.1;
  return (
    <Frame
      eyebrow={`${BRAND.name} data, ${d.updated}`}
      title={view === "pilates" ? "Pilates instructors and studios by county" : view === "pt" ? "Independent personal trainers by county" : "Independent trainers and studios by county"}
      sub={`${n(sum(d.counties, view))} listed across ${list.length} counties. Each dot is one county.`}
      foot={`Source: ${BRAND.name} listings, ${d.updated}. Each listing counts once, in the county of its nearest town. ${BRAND.domain}${FITNESS_MAP_PATH}`}
    >
      <div style={{ display: "flex", width: "100%" }}>
        <svg width={(MAP_W + 2) * scale} height={(MAP_H + 2) * scale} viewBox={`-1 -1 ${MAP_W + 2} ${MAP_H + 2}`} preserveAspectRatio="xMinYMin meet">
          <path d={UK_OUTLINE} fill={SOFT} stroke="#9fb3e0" strokeWidth={0.3} strokeLinejoin="round" />
          {[...d.counties].sort((a, b) => v.count(b) - v.count(a)).map((c) => {
            const k = v.count(c);
            const r = k ? 0.55 + 3 * Math.sqrt(k / max) : 0.35;
            return <circle key={c.slug} cx={mapX(c.lng)} cy={mapY(c.lat)} r={r} fill={k ? ACCENT : "#c4c9d2"} fillOpacity={k ? 0.72 : 1} stroke="#ffffff" strokeWidth={0.15} />;
          })}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, marginLeft: 24 }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: MUTED, paddingBottom: 10, borderBottom: `2px solid ${INK}` }}>Most listed</div>
          {list.slice(0, 14).map((c, i) => (
            <div key={c.slug} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", borderBottom: `1px solid ${LINE}`, padding: "9px 0" }}>
              <div style={{ display: "flex", fontSize: 24, fontWeight: i < 3 ? 700 : 400 }}>{c.name}</div>
              <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: i < 3 ? ACCENT : INK }}>{n(v.count(c))}</div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

function body(chart: Chart, d: ChartData) {
  if (chart.file === `${MAP_VIEWS.all.file}.png`) return <MapChart d={d} view="all" />;
  if (chart.file === `${MAP_VIEWS.pilates.file}.png`) return <MapChart d={d} view="pilates" />;
  if (chart.file === `${MAP_VIEWS.pt.file}.png`) return <MapChart d={d} view="pt" />;
  if (chart.file === "top-uk-counties-for-pilates.png")
    return (
      <Frame eyebrow={`${BRAND.name} data, ${d.updated}`} title="Where to find Pilates: the top 15 counties" sub="Pilates and reformer Pilates instructors and studios listed, by county." foot={`Source: ${BRAND.name} listings, ${d.updated}. Each listing counts once, in the county of its nearest town. ${BRAND.domain}${FITNESS_MAP_PATH}`}>
        <Bars rows={ranked(d.counties, "pilates").slice(0, 15).map((c) => ({ label: c.name, value: c.pilates }))} />
      </Frame>
    );
  if (chart.file === "most-common-personal-trainer-specialisms-uk.png")
    return (
      <Frame eyebrow={`${BRAND.name} data, ${d.updated}`} title="What UK personal trainers specialise in" sub={`Specialisms across ${n(d.total)} independent trainers and studios. Most list more than one.`} foot={`Source: ${BRAND.name} listings, ${d.updated}. ${BRAND.domain}${FITNESS_MAP_PATH}`}>
        <Bars rows={d.topics.slice(0, 15).map((t) => ({ label: t.name, value: t.n }))} />
      </Frame>
    );
  return (
    <Frame eyebrow="Census 2021, England and Wales" title="Where the most fitness workers live" sub={`Sports and fitness workers per 10,000 residents, top 15 council areas. Average: ${EW_PER10K}.`} foot={`Source: ONS Census 2021 (Open Government Licence), analysis by ${BRAND.name}. ${BRAND.domain}${FITNESS_DATA_PATH}`}>
      <Bars rows={CENSUS_AREAS.slice(0, 15).map((a) => ({ label: plainName(a.name), value: a.per10k, text: a.per10k.toFixed(1) }))} />
    </Frame>
  );
}

export async function renderChart(chart: Chart): Promise<ImageResponse> {
  const [d, f] = await Promise.all([chartData(), loadFonts()]);
  return new ImageResponse(body(chart, d), {
    width: chart.width,
    height: chart.height,
    fonts: f,
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800" },
  });
}
