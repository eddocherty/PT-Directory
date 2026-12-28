import type { Race } from "./races";

/**
 * Where a finished race's results are. Checked by hand for RESULTS; two timing sites also keep each race's results at
 * an address worked out from its entry page. Anything else goes to the race's own website, and the page says so.
 */
const RESULTS: Record<string, string> = {
  // These clubs list each year's results on the race page itself (checked 28 December 2026).
  "clevedon-boxing-day-race": "https://clevedonac.co.uk/our-races/boxing-day-race/",
  "totley-two-turtle-doves": "https://www.totleyac.org.uk/two-turtle-doves/",
};

export function resultsFor(r: Race): { url: string; host: string; direct: boolean } {
  const racebest = r.url.match(/^https:\/\/racebest\.com\/races\/([a-z0-9]+)/);
  const timed = r.url.match(/^https:\/\/(?:www\.)?totalracetiming\.co\.uk\/race\/(\d+)/);
  const url = RESULTS[r.slug] ?? (racebest ? `https://racebest.com/results/${racebest[1]}` : timed ? `https://totalracetiming.co.uk/raceresults/${timed[1]}` : r.url);
  return { url, host: new URL(url).hostname.replace(/^www\./, ""), direct: !!RESULTS[r.slug] || !!racebest || !!timed };
}
