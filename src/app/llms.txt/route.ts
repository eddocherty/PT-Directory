import { publishedArticles } from "@/lib/articles";
import { SITE_NAME, abs } from "@/lib/site";
import { festiveCounts, festiveOver } from "@/lib/festive-parkruns";
import { parkrunCounties } from "@/lib/parkrun-counties";
import { liveRaceHubs, longDate, racesBetween, ukToday, upcomingRaces, weekendDates } from "@/lib/races";
import { allStudios, studioTowns } from "@/lib/studios";
import { allTownStats, townIndexable, ukCounts } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { MIN_TRAINERS, TOPICS } from "@/lib/topics";

// A plain-text map of the site for AI search tools (the llms.txt convention): what the site is, and where the
// useful pages are. Numbers come from the live directory, refreshed with the town stats every six hours.
export const revalidate = 21600;

export async function GET() {
  const [uk, stats, parkruns, studios, studioPages] = await Promise.all([
    ukCounts(),
    allTownStats(),
    // Parkrun's own feed: if it is down, the page goes out without those numbers rather than not at all.
    parkrunCounties().catch(() => []),
    allStudios(),
    studioTowns(),
  ]);
  const { sat, sun } = weekendDates();
  const weekend = racesBetween(sat, sun);
  const next = upcomingRaces().filter((r) => r.date).slice(0, 15);
  const fiveK = parkruns.reduce((n, c) => n + c.events.filter((e) => !e.junior).length, 0);
  const festive = festiveOver() ? null : festiveCounts();
  const towns = CITIES.filter((c) => townIndexable(stats[c.slug])).sort((a, b) => (stats[b.slug]?.total ?? 0) - (stats[a.slug]?.total ?? 0));
  const topics = TOPICS.filter((t) => (uk.topics[t.slug] ?? 0) >= MIN_TRAINERS);
  const line = (label: string, path: string, note?: string) => `- [${label}](${abs(path)})${note ? `: ${note}` : ""}`;
  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} is a free UK directory of independent personal trainers, Pilates instructors and small studios. It lists ${uk.total.toLocaleString("en-GB")} trainers across ${towns.length} towns and cities, plus ${uk.online.toLocaleString("en-GB")} who coach online. Visitors browse without signing up and contact trainers directly. Listing details are checked against trainers' own public websites; prices are not shown because they change.`,
    "",
    `## Current facts (${longDate(ukToday())})`,
    `- ${SITE_NAME} lists ${uk.total.toLocaleString("en-GB")} independent personal trainers, Pilates instructors and small studios in the UK.`,
    `- ${studios.length.toLocaleString("en-GB")} of them train people in a personal training studio or private gym.`,
    `- ${upcomingRaces().length.toLocaleString("en-GB")} upcoming UK running races are listed, with dates read from each organiser's own page.`,
    ...(weekend.length ? [`- ${weekend.length} UK running ${weekend.length === 1 ? "race is" : "races are"} listed for the weekend of ${longDate(sat)}.`] : []),
    ...(fiveK ? [`- The UK has ${fiveK.toLocaleString("en-GB")} Saturday 5k parkruns, counted from parkrun's own event list. They are free to join.`] : []),
    ...(festive ? [`- ${festive.newYear} UK parkruns are holding an event on New Year's Day 2027.`] : []),
    "",
    "## Find a trainer",
    line("All UK locations", "/locations", "pick a county, then a town"),
    line("Online personal trainers", "/online"),
    line("Trainers by specialism", "/specialisms"),
    line("Personal training studios", "/personal-training-studios", "private gyms and studios where you train by appointment"),
    line("Trainer match quiz", "/match", "five questions, then a shortlist"),
    "",
    "## Towns and cities",
    ...towns.map((c) => line(`Personal trainers in ${c.name}`, `/locations/${c.slug}`, `${stats[c.slug].total} trainers listed`)),
    "",
    "## Specialisms (UK-wide)",
    ...topics.map((t) => line(t.people, `/specialisms/${t.slug}`, `${uk.topics[t.slug]} trainers`)),
    "",
    "## Personal training studios by town",
    ...[...studioPages].sort((a, b) => a.city.name.localeCompare(b.city.name)).map((t) => line(`Personal training studios in ${t.city.name}`, `/locations/${t.city.slug}/personal-training-studios`, `${t.coaches.length} studios`)),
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
    line("Races this weekend", "/races/this-weekend", "updated every week"),
    line("Parkrun finder", "/parkruns", "every UK parkrun, nearest first, with a page per county"),
    ...(festive
      ? [
          line("New Year's Eve and New Year's Day races", "/new-years-day-races"),
          line("Christmas and New Year parkruns", "/christmas-parkruns"),
          line("New Year's Day parkruns", "/new-years-day-parkruns"),
        ]
      : []),
    ...liveRaceHubs().map((h) => line(h.heading, `/races/${h.slug}`)),
    "",
    "## Next UK races",
    ...next.map((r) => line(r.name, `/races/${r.slug}`, `${longDate(r.date!)}, ${r.place}, ${r.distances.join(", ")}`)),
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
