import { CENSUS_AREAS, type CensusArea } from "./fitness-census-data";
import { CITIES } from "./taxonomy";

export { CENSUS_AREAS, type CensusArea };

/** The page journalists link to. Keep it stable: press releases and pitches quote this address. */
export const FITNESS_DATA_PATH = "/data/fitness-workers";

/** Census 2021, England and Wales totals (TS064 minor group 343, TS001 usual residents). */
export const EW = { workers: 140003, residents: 59597542 };
export const EW_PER10K = Math.round((EW.workers / EW.residents) * 1e5) / 10; // 23.5

/** Census 2021 regions and nations (same tables). Sorted by rate, highest first. */
export const REGIONS = [
  { name: "South East", workers: 26851, residents: 9278065 },
  { name: "South West", workers: 15135, residents: 5701186 },
  { name: "East of England", workers: 16312, residents: 6335074 },
  { name: "London", workers: 21764, residents: 8799728 },
  { name: "East Midlands", workers: 10785, residents: 4880054 },
  { name: "North West", workers: 15861, residents: 7417397 },
  { name: "Yorkshire and the Humber", workers: 10939, residents: 5480774 },
  { name: "Wales", workers: 6104, residents: 3107494 },
  { name: "West Midlands", workers: 11273, residents: 5950757 },
  { name: "North East", workers: 4982, residents: 2647013 },
]
  .map((r) => ({ ...r, per10k: Math.round((r.workers / r.residents) * 1e5) / 10 }))
  .sort((a, b) => b.per10k - a.per10k);

/** England's eight core cities plus Cardiff, the big-city comparison the press asks for. */
const BIG_CITY_CODES = ["E06000023", "E08000035", "E08000019", "W06000015", "E08000021", "E08000012", "E08000003", "E06000018", "E08000025"];
export const BIG_CITIES = BIG_CITY_CODES.map((c) => CENSUS_AREAS.find((a) => a.code === c)!).sort((a, b) => b.per10k - a.per10k);

/**
 * UK Annual Population Survey, Jan to Dec 2025, SOC 2020 unit group 3433 "Fitness and wellbeing instructors"
 * (Nomis dataset NM_218_1). Survey estimates, so rounded and quoted as "about".
 */
export const APS_2025 = { instructors: 64800, ci: 10000, selfEmployed: 40300, women: 36000 };

/** LocalPT's own listings on 1 December 2026 (published, real trainers only). */
export const DIRECTORY_SNAPSHOT = {
  date: "1 December 2026",
  trainers: 1321,
  strength: 704,
  pilates: 647,
  online: 321,
  homeVisits: 76,
  rehab: 397,
  olderAdults: 234,
  prePostNatal: 108,
};

export const pct = (n: number, of: number) => Math.round((n / of) * 100);

/** Plain name for a council area, as a reader would say it ("Bristol" not "Bristol, City of"). */
export const plainName = (name: string) =>
  name.replace(/, City of$/, "").replace(/, County of$/, "").replace(/^Kingston upon Hull$/, "Hull").replace(/^St\. /, "St ");

/** The LocalPT town page for a council area, where one shares its name. */
export function townFor(area: CensusArea) {
  const n = plainName(area.name).toLowerCase();
  return CITIES.find((c) => c.name.toLowerCase() === n || c.name.toLowerCase().replace(/ & /g, " and ") === n);
}
