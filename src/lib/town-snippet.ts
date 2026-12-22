import { seoTitle } from "./site";
import { liveSpecialisms, type TownStats } from "./stats";
import { topicLower } from "./topics";

/** Google shows about 155 to 160 characters of a description on a phone. */
const SHOWN_DESCRIPTION = 158;

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));
const num = (n: number) => n.toLocaleString("en-GB");

/**
 * What a town's search result says. Search Console, 14-20 Dec 2026: town pages had 3,964 impressions and 5 clicks, with
 * the same sentence under all 270 titles. The title now says what you can do there, without a year that looks out of date
 * every December, and the description names the places and specialisms that town actually has.
 */
export function townTitle(town: string, n: number) {
  if (n < 3) return seoTitle(`Personal trainers in ${town}`);
  const base = `Personal trainers in ${town}: ${num(n)}`;
  // The longest version that Google will show in full.
  const options = [`${base} PTs near you, free to compare`, `${base} local PTs to compare`, `${base} local PTs`];
  return seoTitle(options.find((t) => t.length <= 62) ?? options[2]);
}

export function townDescription(town: string, s: TownStats) {
  const places = Object.entries(s.places).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([p]) => p);
  const topics = liveSpecialisms(s).map((x) => `${topicLower(x.topic.name)} (${num(x.count)})`);
  const write = (p: number, t: number) =>
    [
      `Compare ${num(s.total)} independent ${s.total === 1 ? "PT" : "PTs"} in and around ${town}${p ? `, including ${list(places.slice(0, p))}` : ""}.`,
      t ? `Most common: ${topics.slice(0, t).join(", ")}.` : "",
      "No sign-up, contact them direct.",
    ].filter(Boolean).join(" ");
  for (const [p, t] of [[3, 3], [3, 2], [2, 2], [1, 2], [1, 1], [0, 2], [0, 1]]) {
    const text = write(Math.min(p, places.length), Math.min(t, topics.length));
    if (text.length <= SHOWN_DESCRIPTION) return text;
  }
  return write(0, 0);
}
