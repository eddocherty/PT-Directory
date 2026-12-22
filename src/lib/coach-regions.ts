import { nearestTown, townFor } from "./stats";
import type { City } from "./taxonomy";
import type { PlacedTrainer } from "./trainers";

/** UK regions and nations, north to south, with the counties (as named in taxonomy.ts) in each English region. */
const REGIONS: { slug: string; name: string; counties?: string[] }[] = [
  { slug: "scotland", name: "Scotland" },
  { slug: "northern-ireland", name: "Northern Ireland" },
  { slug: "north-east", name: "North East", counties: ["Northumberland", "Tyne and Wear", "County Durham"] },
  { slug: "north-west", name: "North West", counties: ["Cumbria", "Lancashire", "Greater Manchester", "Merseyside", "Cheshire"] },
  { slug: "yorkshire", name: "Yorkshire", counties: ["North Yorkshire", "West Yorkshire", "South Yorkshire", "East Riding of Yorkshire"] },
  { slug: "east-midlands", name: "East Midlands", counties: ["Derbyshire", "Nottinghamshire", "Lincolnshire", "Leicestershire", "Rutland", "Northamptonshire"] },
  { slug: "west-midlands", name: "West Midlands", counties: ["Staffordshire", "Shropshire", "West Midlands", "Warwickshire", "Worcestershire", "Herefordshire"] },
  { slug: "wales", name: "Wales" },
  { slug: "east-of-england", name: "East of England", counties: ["Norfolk", "Suffolk", "Cambridgeshire", "Bedfordshire", "Hertfordshire", "Essex"] },
  { slug: "london", name: "London", counties: ["Greater London"] },
  { slug: "south-east", name: "South East", counties: ["Oxfordshire", "Buckinghamshire", "Berkshire", "Hampshire", "Surrey", "Kent", "East Sussex", "West Sussex"] },
  { slug: "south-west", name: "South West", counties: ["Gloucestershire", "Bristol", "Wiltshire", "Somerset", "Dorset", "Devon", "Cornwall"] },
];

const regionOfTown = (town: City) => REGIONS.find((r) => (r.counties ? r.counties.includes(town.county) : r.name === town.nation));

/** Listings name a county, a region or a nation here, such as "Kent", "London" or "Yorkshire and the Humber". */
const regionOfListing = (region: string | null) =>
  region ? REGIONS.find((r) => r.name === region || r.counties?.includes(region) || (r.slug === "yorkshire" && region.startsWith("Yorkshire"))) : undefined;

export type RegionCoach = { id: string; slug: string; name: string; town: string; online: boolean };
export type CoachRegion = { slug: string; name: string; coaches: RegionCoach[] };

/**
 * Trainers sorted into UK regions by the region on their listing, or the nearest town we cover when it names something
 * smaller (the nearest town alone would put Harrow in the East of England). Anyone who only coaches online goes in a
 * last "Online" group, because where they live doesn't matter to a client. Empty regions are left out.
 */
export function groupByRegion(trainers: PlacedTrainer[]): CoachRegion[] {
  const groups = new Map<string, RegionCoach[]>();
  for (const t of trainers) {
    const town = t.in_person ? (townFor(t.city) ?? (t.point ? nearestTown(t.point).city : undefined)) : undefined;
    const region = t.in_person ? (regionOfListing(t.region) ?? (town && regionOfTown(town))) : undefined;
    const slug = region?.slug ?? "online";
    const row = { id: t.id, slug: t.slug, name: t.name, town: t.city ?? town?.name ?? "Online", online: t.online };
    groups.set(slug, [...(groups.get(slug) ?? []), row]);
  }
  return [...REGIONS, { slug: "online", name: "Online, anywhere in the UK" }].flatMap((r) => {
    const coaches = groups.get(r.slug);
    if (!coaches) return [];
    return [{ slug: r.slug, name: r.name, coaches: coaches.sort((a, b) => a.town.localeCompare(b.town) || a.name.localeCompare(b.name)) }];
  });
}
