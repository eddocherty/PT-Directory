import { CHARTS, chartByFile, renderChart } from "@/lib/charts";

/** /charts/<descriptive-name>.png: our own data charts as real image files, rebuilt every six hours. */
export const revalidate = 21600;

export function generateStaticParams() {
  return CHARTS.map((c) => ({ image: c.file }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ image: string }> }) {
  const chart = chartByFile((await params).image);
  if (!chart) return new Response("Not found", { status: 404 });
  return renderChart(chart);
}
