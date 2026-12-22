import { ukToday } from "./races";

/**
 * HYROX events in the UK, for /hyrox. Dates, race days and venues were read from each event's own page on hyrox.com
 * on 22 Dec 2026. Finished events drop off by themselves. Re-check before adding the 2027/28 season (tickets and dates
 * usually appear at hyrox.com/find-my-race). We never say whether tickets are available, because that changes daily.
 */
export type HyroxEvent = {
  slug: string;
  /** Town page (CITIES slug) the venue is in. */
  town: string;
  city: string;
  start: string;
  end: string;
  when: string;
  days: string;
  venue: string;
  url: string;
};

export const HYROX_CHECKED = "22 December 2026";

const EVENTS: HyroxEvent[] = [
  { slug: "manchester", town: "manchester", city: "Manchester", start: "2027-01-20", end: "2027-01-31", when: "20 to 31 January 2027", days: "Racing 20 to 24 January and 27 to 31 January", venue: "Manchester Central, Windmill Street, M2 3GX", url: "https://hyrox.com/event/hyrox-manchester/" },
  { slug: "glasgow", town: "glasgow", city: "Glasgow", start: "2027-03-10", end: "2027-03-14", when: "10 to 14 March 2027", days: "Racing Wednesday to Sunday", venue: "Scottish Event Campus (SEC), Exhibition Way, G3 8YW", url: "https://hyrox.com/event/hyrox-glasgow-2/" },
  { slug: "london-olympia", town: "london", city: "London Olympia", start: "2027-04-24", end: "2027-05-02", when: "24 April to 2 May 2027", days: "Racing 24 and 25 April, then 28 April to 2 May", venue: "Olympia London, Hammersmith Road, W14 8UX", url: "https://hyrox.com/event/hyrox-london-olympia-2/" },
  { slug: "cardiff", town: "cardiff", city: "Cardiff", start: "2027-05-20", end: "2027-05-29", when: "20 to 29 May 2027", days: "Race days still to be announced", venue: "Principality Stadium, Westgate Street, CF10 1NS", url: "https://hyrox.com/event/hyrox-cardiff-2/" },
];

/** UK events that haven't finished, soonest first. */
export const hyroxEvents = (now = new Date()) => EVENTS.filter((e) => e.end >= ukToday(now));

/** Whole days until an event starts (0 or less once it is on). */
export const daysTo = (iso: string, now = new Date()) =>
  Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${ukToday(now)}T12:00:00Z`)) / 86_400_000);

/** The year in the page title: the next event's, or next season's once the list has run out. */
export const hyroxYear = (now = new Date()) => (hyroxEvents(now)[0]?.start ?? EVENTS[EVENTS.length - 1].start).slice(0, 4);

/** Specialisms whose pages point to /hyrox: what the race actually tests. */
export const HYROX_TOPICS = new Set(["strength", "functional", "crossfit", "hiit", "running", "endurance", "sports-performance"]);

/**
 * The eight stations in race order, each after a 1 km run. Distances and weights from the HYROX singles rulebook, season
 * 2026/27, and hyrox.com/the-fitness-race. Weights: women open, women pro, men open, men pro. Sleds include the sled.
 */
export const STATIONS: { name: string; amount: string; what: string; weights?: [string, string, string, string] }[] = [
  { name: "SkiErg", amount: "1,000 m", what: "A standing machine that copies cross-country skiing. Pull both handles down and drive from the hips." },
  { name: "Sled push", amount: "50 m", what: "A loaded sled, pushed up and down a lane. Slow, heavy and hard on the legs, so it often decides how the rest of the race feels.", weights: ["102 kg", "152 kg", "152 kg", "202 kg"] },
  { name: "Sled pull", amount: "50 m", what: "The same idea backwards: haul the sled towards you on a rope.", weights: ["78 kg", "103 kg", "103 kg", "153 kg"] },
  { name: "Burpee broad jumps", amount: "80 m", what: "Chest to the floor, up, jump forwards, repeat until the line." },
  { name: "Rowing", amount: "1,000 m", what: "An indoor rowing machine, and for many people the first chance to settle their breathing." },
  { name: "Farmers carry", amount: "200 m", what: "Walk or jog with a kettlebell in each hand. Grip usually gives up before legs do.", weights: ["2 x 16 kg", "2 x 24 kg", "2 x 24 kg", "2 x 32 kg"] },
  { name: "Sandbag lunges", amount: "100 m", what: "Walking lunges with a sandbag across your shoulders.", weights: ["10 kg", "20 kg", "20 kg", "30 kg"] },
  { name: "Wall balls", amount: "100 reps", what: "Squat, then throw a ball up to a target. One hundred times, on tired legs, to finish.", weights: ["4 kg", "6 kg", "6 kg", "9 kg"] },
];
