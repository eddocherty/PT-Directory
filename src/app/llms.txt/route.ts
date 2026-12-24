import { publishedArticles } from "@/lib/articles";
import { SITE_NAME, abs } from "@/lib/site";
import { allTownStats, townIndexable, ukCounts } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { MIN_TRAINERS, TOPICS } from "@/lib/topics";

// A plain-text map of the site for AI search tools (the llms.txt convention): what the site is, and where the
// useful pages are. Numbers come from the live directory, refreshed with the town stats every six hours.
export const revalidate = 21600;

export async function GET() {
  const [uk, stats] = await Promise.all([ukCounts(), allTownStats()]);
  const towns = CITIES.filter((c) => townIndexable(stats[c.slug])).sort((a, b) => (stats[b.slug]?.total ?? 0) - (stats[a.slug]?.total ?? 0));
  const topics = TOPICS.filter((t) => (uk.topics[t.slug] ?? 0) >= MIN_TRAINERS);
  const line = (label: string, path: string, note?: string) => `- [${label}](${abs(path)})${note ? `: ${note}` : ""}`;
  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} is a free UK directory of independent personal trainers, Pilates instructors and small studios. It lists ${uk.total.toLocaleString("en-GB")} trainers across ${towns.length} towns and cities, plus ${uk.online.toLocaleString("en-GB")} who coach online. Visitors browse without signing up and contact trainers directly. Listing details are checked against trainers' own public websites; prices are not shown because they change.`,
    "",
    "## Find a trainer",
    line("All UK locations", "/locations", "pick a county, then a town"),
    line("Online personal trainers", "/online"),
    line("Trainers by specialism", "/specialisms"),
    line("Trainer match quiz", "/match", "five questions, then a shortlist"),
    "",
    "## Towns and cities",
    ...towns.map((c) => line(`Personal trainers in ${c.name}`, `/locations/${c.slug}`, `${stats[c.slug].total} trainers listed`)),
    "",
    "## Specialisms (UK-wide)",
    ...topics.map((t) => line(t.people, `/specialisms/${t.slug}`, `${uk.topics[t.slug]} trainers`)),
    "",
    "## Articles",
    ...publishedArticles().map((g) => line(g.headline, `/articles/${g.slug}`, g.summary)),
    "",
    "## For personal trainers",
    line("Tools and guides for personal trainers", "/for-trainers"),
    line("Personal trainer rate calculator", "/tools/personal-trainer-rate-calculator", "session price needed for a target take-home, 2026 to 2027 UK tax"),
    line("Local trainer market checker", "/tools/local-trainer-market", "trainers and specialisms listed within 10 miles of each town"),
    line("Register as a trainer", "/register"),
    "",
    "## Running and races",
    line("UK running races", "/races", "marathons, halves, 10Ks and 5Ks with countdowns, by distance, month, county and town"),
    line("Christmas and New Year parkruns", "/christmas-parkruns"),
    line("New Year's Day parkruns", "/new-years-day-parkruns"),
    "",
    "## Tools and data",
    line("Fitness tools", "/tools", "calorie, BMI, one-rep max, pace and protein calculators"),
    line("UK fitness workers by area", "/data/fitness-workers", "Census 2021 ranking"),
    line("UK fitness map", "/fitness-map"),
    line("Britain's Pilates hotspots", "/data/pilates-hotspots", "share of Pilates and reformer teachers by town, from our listings"),
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
