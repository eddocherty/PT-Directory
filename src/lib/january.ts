import { festiveFor, festiveOver, NEW_YEAR } from "./festive-parkruns";
import { milesBetween } from "./geocode";
import type { ParkrunEvent } from "./parkrun";
import { RACE_RADIUS, racesNear, type Race } from "./races";
import { townIndexable, type TownStats } from "./stats";
import type { City } from "./taxonomy";
import { MIN_TRAINERS, topicBySlug, type Topic } from "./topics";

/**
 * "January fitness in <town>" pages: one place to find what you need to start in the new year, built only from
 * our own listings, parkrun's public event list and the races we have checked. No prices and nothing we can't verify.
 */

/** The January these pages are about: next January in December, this one in January, otherwise next year's. */
export function januaryYear(now = new Date()) {
  const ym = now.toLocaleDateString("en-CA", { timeZone: "Europe/London" }).slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  return m === 1 ? y : y + 1;
}

/** The kinds of help people look for when they start in January, in the order the page shows them. */
export const JANUARY_GROUPS: { topic: string; short: string; heading: string; blurb: string }[] = [
  { topic: "confidence", short: "beginners", heading: "Trainers who work with beginners", blurb: "New to training, or coming back after a long break? These trainers list beginners and confidence as something they help with." },
  { topic: "weight-loss", short: "weight loss", heading: "Trainers for weight loss", blurb: "If your new year goal is to lose weight, these trainers list it as a specialism. Ask how they handle food as well as exercise." },
  { topic: "pilates", short: "Pilates", heading: "Pilates instructors and studios", blurb: "Low impact and good for a stiff back after Christmas. Many run small classes as well as one-to-ones." },
  { topic: "bootcamp", short: "bootcamps", heading: "Outdoor bootcamps and small groups", blurb: "Training with a group can make a dark January morning a lot easier to turn up for." },
];

export type JanuaryGroup = { topic: Topic; short: string; heading: string; blurb: string; count: number };

/** Groups with enough trainers within the town radius to be worth a section. */
export function januaryGroups(s: TownStats | undefined): JanuaryGroup[] {
  if (!s) return [];
  return JANUARY_GROUPS.flatMap((g) => {
    const topic = topicBySlug(g.topic);
    const count = s.topics[g.topic] ?? 0;
    return topic && count >= MIN_TRAINERS ? [{ ...g, topic, count }] : [];
  });
}

/**
 * Indexed (and in the sitemap) only when the town page itself is, and when at least two of the January groups have
 * real trainers behind them, so every indexed page lists something the plain town page doesn't lead with.
 */
export const januaryIndexable = (s: TownStats | undefined) => townIndexable(s) && januaryGroups(s).length >= 2;

/** From mid-December to the end of January, when people are looking for a new year start, other pages point here too. */
export function januarySeason(now = new Date()) {
  const md = now.toLocaleDateString("en-CA", { timeZone: "Europe/London" }).slice(5);
  return md >= "12-15" || md <= "01-31";
}

/** Races near the town in the January the page is about, plus New Year's Day. */
export function januaryRacesNear(city: City, now = new Date()): Race[] {
  const y = januaryYear(now);
  return racesNear(city, now).filter((r) => r.date?.startsWith(`${y}-01`));
}

/** A first race wants eight weeks or more of training, so these start two months out and stop at the end of spring. */
const FIRST_RACE_WEEKS = 8;

/** 5K and 10K road races near the town that a beginner starting now has time to train for, soonest first: from eight weeks away to the end of May. */
export function springRacesNear(city: City, now = new Date()): Race[] {
  const from = new Date(now.getTime() + FIRST_RACE_WEEKS * 7 * 86_400_000).toISOString().slice(0, 10);
  const until = `${januaryYear(now)}-05-31`;
  return racesNear(city, now).filter((r) => r.date && r.date >= from && r.date <= until && r.distances.some((d) => /^(5|10)k$/i.test(d)) && !r.distances.some((d) => /trail|ultra/i.test(d)));
}

/** How far the New Year's Day parkrun list reaches from a town centre. */
export const NYD_PARKRUN_MILES = 12;

/** parkruns within reach that are on for New Year's Day, nearest first (only until the day has passed). */
export function newYearParkrunsNear(city: City, events: ParkrunEvent[], now = new Date()) {
  if (`${januaryYear(now)}-01-01` !== NEW_YEAR || festiveOver(now)) return [];
  return events
    .filter((e) => festiveFor(e.slug)?.newYear)
    .map((event) => ({ event, miles: milesBetween(city, event) }))
    .filter((x) => x.miles <= NYD_PARKRUN_MILES)
    .sort((a, b) => a.miles - b.miles);
}

export { RACE_RADIUS };
