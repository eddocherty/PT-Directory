import { milesBetween } from "./geocode";
import { CITIES, type City } from "./taxonomy";

/**
 * Real UK road races, each linked to its organiser's own website. Every date was read from the organiser's
 * site or the race's official entry page on 2 December 2026. A race whose next date isn't published yet has
 * no `date`, only the month it usually runs, and the page says "Usually <month>" rather than guessing a day.
 *
 * To add a race: check the date on the organiser's site, set `town` to the nearest town we cover (it decides
 * which town pages show it) and keep the list in date order. Races drop off the pages the day after they run.
 */
export type Race = {
  slug: string;
  name: string;
  /** Main distances, shortest last is fine: shown as written. */
  distances: string[];
  /** Where it starts, in words. */
  place: string;
  /** Nearest town we list (a CITIES slug). */
  town: string;
  /** Race day (the main race if it runs over a weekend), ISO yyyy-mm-dd, only when the organiser has published it. */
  date?: string;
  /** Month it usually runs, 1-12, for races whose next date isn't out yet. */
  month: number;
  url: string;
};

export const RACES: Race[] = [
  { slug: "bath-half", name: "Bath Half", distances: ["Half marathon"], place: "Bath", town: "bath", date: "2027-03-14", month: 3, url: "https://www.londonmarathonevents.co.uk/bath-half" },
  { slug: "cambridge-half", name: "Cambridge Half Marathon", distances: ["Half marathon"], place: "Cambridge", town: "cambridge", date: "2027-03-14", month: 3, url: "https://www.cambridgehalfmarathon.com/" },
  { slug: "liverpool-half", name: "Liverpool Half Marathon", distances: ["Half marathon", "10 miles"], place: "Liverpool", town: "liverpool", date: "2027-03-14", month: 3, url: "https://www.btrliverpool.com/events/liverpool-half-marathon-and-10-mile" },
  { slug: "reading-half", name: "Reading Half Marathon", distances: ["Half marathon"], place: "Reading", town: "reading", date: "2027-03-21", month: 3, url: "https://www.readinghalfmarathon.com/" },
  { slug: "swansea-half", name: "Swansea Half Marathon", distances: ["Half marathon"], place: "Swansea", town: "swansea", date: "2027-03-21", month: 3, url: "https://www.swanseahalfmarathon.co.uk/" },
  { slug: "brighton-marathon", name: "Brighton Marathon Weekend", distances: ["Marathon", "10K"], place: "Brighton", town: "brighton", date: "2027-04-04", month: 4, url: "https://www.londonmarathonevents.co.uk/brighton-marathon-weekend" },
  { slug: "sheffield-half", name: "Sheffield Half Marathon", distances: ["Half marathon"], place: "Sheffield", town: "sheffield", date: "2027-04-04", month: 4, url: "https://www.runforall.com/events/half-marathon/sheffield-half-marathon/" },
  { slug: "manchester-marathon", name: "Manchester Marathon", distances: ["Marathon"], place: "Manchester", town: "manchester", date: "2027-04-18", month: 4, url: "https://www.manchestermarathon.co.uk/" },
  { slug: "london-marathon", name: "London Marathon", distances: ["Marathon"], place: "London, over two days", town: "london", date: "2027-04-25", month: 4, url: "https://www.londonmarathonevents.co.uk/london-marathon" },
  { slug: "belfast-marathon", name: "Belfast City Marathon", distances: ["Marathon", "Team relay"], place: "Belfast", town: "belfast", date: "2027-05-02", month: 5, url: "https://belfastcitymarathon.com/" },
  { slug: "great-birmingham-run", name: "Great Birmingham Run", distances: ["Half marathon", "10K"], place: "Birmingham", town: "birmingham", date: "2027-05-02", month: 5, url: "https://www.greatrun.org/events/great-birmingham-run/" },
  { slug: "great-bristol-run", name: "Great Bristol Run", distances: ["Half marathon", "10K"], place: "Bristol", town: "bristol", date: "2027-05-09", month: 5, url: "https://www.greatrun.org/events/great-bristol-run/" },
  { slug: "leeds-half", name: "Leeds Half Marathon", distances: ["Half marathon"], place: "Leeds", town: "leeds", date: "2027-05-09", month: 5, url: "https://runforall.com/events/half-marathon/leeds-half-marathon" },
  { slug: "hackney-half", name: "Hackney Half", distances: ["Half marathon"], place: "Hackney, London", town: "london", date: "2027-05-16", month: 5, url: "https://www.hackneymoves.com/" },
  { slug: "plymouth-half", name: "Britain's Ocean City Running Festival", distances: ["Half marathon", "10K"], place: "Plymouth", town: "plymouth", date: "2027-05-16", month: 5, url: "https://runplymouth.co.uk/" },
  { slug: "great-manchester-run", name: "Great Manchester Run", distances: ["Half marathon", "10K"], place: "Manchester", town: "manchester", date: "2027-05-23", month: 5, url: "https://www.greatrun.org/events/great-manchester-run/" },
  { slug: "edinburgh-marathon-festival", name: "Edinburgh Marathon Festival", distances: ["Marathon", "Half marathon", "10K"], place: "Edinburgh", town: "edinburgh", date: "2027-05-30", month: 5, url: "https://www.edinburghmarathon.com/" },
  { slug: "great-north-run", name: "Great North Run", distances: ["Half marathon"], place: "Newcastle to South Shields", town: "newcastle", date: "2027-09-12", month: 9, url: "https://www.greatrun.org/events/great-north-run/" },
  { slug: "loch-ness-marathon", name: "Loch Ness Marathon", distances: ["Marathon", "10K", "5K"], place: "Loch Ness to Inverness", town: "inverness", date: "2027-09-26", month: 9, url: "https://www.lochnessmarathon.com/" },
  { slug: "robin-hood-half", name: "Robin Hood Half Marathon", distances: ["Half marathon"], place: "Nottingham", town: "nottingham", date: "2027-09-26", month: 9, url: "https://www.robinhoodhalfmarathon.co.uk/" },
  { slug: "cardiff-half", name: "Cardiff Half Marathon", distances: ["Half marathon"], place: "Cardiff", town: "cardiff", date: "2027-10-03", month: 10, url: "https://www.cardiffhalfmarathon.co.uk/" },
  { slug: "great-scottish-run", name: "Great Scottish Run", distances: ["Half marathon", "10K"], place: "Glasgow", town: "glasgow", date: "2027-10-03", month: 10, url: "https://www.greatrun.org/events/great-scottish-run/" },
  { slug: "chester-marathon", name: "Chester Marathon", distances: ["Marathon"], place: "Chester", town: "chester", date: "2027-10-10", month: 10, url: "https://www.activeleisureevents.co.uk/marathon" },
  { slug: "oxford-half", name: "Oxford Half", distances: ["Half marathon"], place: "Oxford", town: "oxford", date: "2027-10-10", month: 10, url: "https://www.oxfordhalf.com/" },
  { slug: "royal-parks-half", name: "Royal Parks Half Marathon", distances: ["Half marathon"], place: "Hyde Park, London", town: "london", date: "2027-10-10", month: 10, url: "https://www.royalparkshalf.com/" },
  { slug: "great-south-run", name: "Great South Run", distances: ["10 miles", "5K"], place: "Portsmouth", town: "portsmouth", date: "2027-10-17", month: 10, url: "https://www.greatrun.org/events/great-south-run/" },
  { slug: "yorkshire-marathon", name: "Yorkshire Marathon", distances: ["Marathon", "10 miles"], place: "York", town: "york", date: "2027-10-17", month: 10, url: "https://runforall.com/events/marathon/yorkshire-marathon" },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Sun 18 Apr 2027" for a published date, "Usually May" otherwise. */
export function raceWhen(r: Race) {
  if (!r.date) return `Usually ${MONTHS[r.month - 1]}`;
  const d = new Date(`${r.date}T12:00:00Z`);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
}

/** Races still to come, soonest first. Undated races sit in their usual month. */
export function upcomingRaces(now = new Date()): Race[] {
  const today = now.toISOString().slice(0, 10);
  const key = (r: Race) => r.date ?? `${now.getUTCFullYear() + (r.month < now.getUTCMonth() + 1 ? 1 : 0)}-${String(r.month).padStart(2, "0")}-15`;
  return RACES.filter((r) => !r.date || r.date >= today).sort((a, b) => key(a).localeCompare(key(b)) || a.name.localeCompare(b.name));
}

export const RACE_RADIUS = 30;

/** Upcoming races starting within RACE_RADIUS miles of a town, soonest first. */
export function racesNear(city: City, now = new Date()): Race[] {
  return upcomingRaces(now).filter((r) => {
    const t = CITIES.find((c) => c.slug === r.town);
    return t && milesBetween(city, t) <= RACE_RADIUS;
  });
}
