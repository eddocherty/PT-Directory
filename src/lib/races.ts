import { milesBetween } from "./geocode";
import { EXTRA_DATES, ORGANISER_RACES } from "./organiser-races";
import { CITIES, type City } from "./taxonomy";

/**
 * Real UK road and trail races, each linked to its organiser's own website. Every date was read from the organiser's
 * site or the race's official entry page (2 December 2026 for the first 27, 8 December 2026 for the next batch, 16 December 2026 for the Boxing Day, New Year's Eve and New Year's Day races). A race whose next date isn't published yet has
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
  /** Only when the start is in a different county from that town. */
  county?: string;
  /** Race day (the main race if it runs over a weekend), ISO yyyy-mm-dd, only when the organiser has published it. */
  date?: string;
  /** Month it usually runs, 1-12, for races whose next date isn't out yet. */
  month: number;
  url: string;
  /** Other dates for a race that runs several times a year, each with its own entry page. */
  more?: RaceEdition[];
};
export type RaceEdition = { date: string; url: string };

const FIRST_RACES: Race[] = [
  { slug: "aberdeen-santa-run", name: "Aberdeen Santa Run 5K", distances: ["5K"], place: "Beach promenade, Aberdeen", town: "aberdeen", date: "2026-12-13", month: 12, url: "https://www.fitlikejoggers.com/" },
  { slug: "brighton-boxing-day-races", name: "\"Chris Carter\" Boxing Day Races", distances: ["1 to 4 laps (about 1.2 to 4.5 miles)"], place: "Preston Park, Brighton", town: "brighton", date: "2026-12-26", month: 12, url: "https://brightonandhoveac.com/2026-boxing-day-races/" },
  { slug: "aylesbury-boxing-day-5k", name: "Vale of Aylesbury Boxing Day Race", distances: ["5K"], place: "Market Square, Aylesbury", town: "aylesbury", date: "2026-12-26", month: 12, url: "https://www.voaac.org.uk/boxing-day-race-2/" },
  { slug: "boxing-day-boomerang", name: "Boxing Day Boomerang 5K & 10K", distances: ["10K", "5K"], place: "Dundonald Castle, near Kilmarnock", town: "ayr", date: "2026-12-26", month: 12, url: "https://www.sientries.co.uk/event/boxing-day-boomerang-2026" },
  { slug: "boxing-day-challenge-egham", name: "Boxing Day Challenge", distances: ["6-hour lapped run", "5K or 10K"], place: "Wraysbury, by the Thames near Egham", town: "slough", date: "2026-12-26", month: 12, url: "https://www.circuitrunning.co.uk/e/boxing-day-challenge-13193" },
  { slug: "chester-round-the-walls", name: "Chester Round the Walls Race", distances: ["About 6K"], place: "Chester Racecourse (the Roodee)", town: "chester", date: "2026-12-26", month: 12, url: "https://wcac.niftyentries.com/Chester-Round-the-Walls-Race-2026" },
  { slug: "clevedon-boxing-day-race", name: "Clevedon Boxing Day Race", distances: ["4 miles", "Junior 3K"], place: "Clevedon, North Somerset", town: "bristol", county: "Somerset", date: "2026-12-26", month: 12, url: "https://clevedonac.co.uk/our-races/boxing-day-race/" },
  { slug: "groggy-doggy", name: "Groggy Doggy", distances: ["5.2 miles", "2.6 miles", "Trail"], place: "Outney Common, Bungay", town: "norwich", county: "Suffolk", date: "2026-12-26", month: 12, url: "https://blackdogs.run/events/groggy-doggy/" },
  { slug: "runners-v-riders", name: "Runners v Riders", distances: ["3.5 miles", "Trail"], place: "Friday Woods, Colchester", town: "colchester", date: "2026-12-26", month: 12, url: "https://www.entrycentral.com/" },
  { slug: "stockport-boxing-day-5k", name: "Stockport Harriers Boxing Day 5K", distances: ["5K"], place: "Woodbank Stadium, Stockport", town: "stockport", date: "2026-12-26", month: 12, url: "https://stk10.co.uk/boxingday5km/" },
  { slug: "totley-two-turtle-doves", name: "Two Turtle Doves fell race", distances: ["7.8km", "Trail"], place: "Totley, Sheffield", town: "sheffield", date: "2026-12-26", month: 12, url: "https://www.totleyac.org.uk/two-turtle-doves/" },
  { slug: "whitley-bay-pudding-run", name: "Whitley Bay Boxing Day Pudding Run", distances: ["5K"], place: "The Links, Whitley Bay", town: "north-shields", date: "2026-12-26", month: 12, url: "https://racebest.com/races/gzkr6" },
  { slug: "worden-park-boxing-day-10k", name: "Worden Park Boxing Day 10K", distances: ["10K"], place: "Worden Park, Leyland", town: "chorley", date: "2026-12-26", month: 12, url: "https://bookitzone.com/alan_taylor_3/RrjFFX" },
  { slug: "brewdog-christmas-run", name: "BrewDog Christmas Run (fun run)", distances: ["21 miles", "15 miles"], place: "Aberdeen to Ellon", town: "aberdeen", date: "2026-12-28", month: 12, url: "https://www.fitlikejoggers.com/brewdogrun" },
  { slug: "bell-challenge-nye", name: "Bell Challenge, New Year's Eve", distances: ["8-hour lapped run"], place: "Capel Lane, Exmouth", town: "exeter", date: "2026-12-31", month: 12, url: "https://www.evententry.co.uk/running-events-devon-2026-bell-challenge-day-4" },
  { slug: "hogmanhoway-5k", name: "HogmanHoway 5K", distances: ["5K"], place: "Civic Centre, Newcastle (7.30pm)", town: "newcastle", date: "2026-12-31", month: 12, url: "https://eventsofthenorth.com/event/hogmanhoway-5k/" },
  { slug: "marham-new-years-eve-10k", name: "Marham Flyers New Year's Eve 10K", distances: ["10K"], place: "Marham, Norfolk", town: "kings-lynn", date: "2026-12-31", month: 12, url: "https://www.totalracetiming.co.uk/race/710" },
  { slug: "shrewsbury-nye-midnight-run", name: "New Year's Eve Midnight Run, Shrewsbury", distances: ["10K", "5K", "2.5K"], place: "The Quarry, Shrewsbury (11.45pm)", town: "shrewsbury", date: "2026-12-31", month: 12, url: "https://www.letsdothis.com/gb/e/the-uk-new-years-eve-midnight-run-256331" },
  { slug: "st-albans-new-years-eve-10k", name: "St Albans New Year's Eve 10K", distances: ["10K"], place: "Highfield Park, St Albans", town: "st-albans", date: "2026-12-31", month: 12, url: "https://www.atwevents.co.uk/e/atw-st-albans-new-years-eve-10k-10337" },
  { slug: "trails-and-ales-nye-fell-race", name: "Trails and Ales New Year's Eve Fell Race", distances: ["7 miles", "Trail"], place: "Rivington, near Bolton", town: "chorley", date: "2026-12-31", month: 12, url: "https://www.trailblazingevents.co.uk/e/trails-and-ales-new-years-eve-fell-race-14815" },
  { slug: "winter-tolkien-trail", name: "Winter Tolkien Trail Race", distances: ["11.1km", "Trail"], place: "Stonyhurst College, Clitheroe", town: "blackburn", date: "2026-12-31", month: 12, url: "https://www.sientries.co.uk/event/the-winter-tolkien-trail-race-2026" },
  { slug: "andy-osullivan-nyd-awakener", name: "Andy O'Sullivan's New Year's Day Awakener", distances: ["5K", "Junior 2K"], place: "Whitworth, Rochdale", town: "rochdale", date: "2027-01-01", month: 1, url: "https://bookitzone.com/lee_passco/DcEFFX" },
  { slug: "bell-challenge-nyd", name: "Bell Challenge, New Year's Day", distances: ["8-hour lapped run"], place: "Capel Lane, Exmouth", town: "exeter", date: "2027-01-01", month: 1, url: "https://www.evententry.co.uk/running-events-devon-2026-bell-challenge-day-5" },
  { slug: "broadstone-quarter-marathon", name: "Broadstone Quarter Marathon", distances: ["Quarter marathon"], place: "Broadstone, Poole", town: "poole", date: "2027-01-01", month: 1, url: "https://poolerunners.co.uk/broadstone-quarter/" },
  { slug: "cleethorpes-new-years-day-10k", name: "Cleethorpes New Year's Day 10K", distances: ["10K"], place: "Kings Road, Cleethorpes", town: "hull", date: "2027-01-01", month: 1, url: "https://theentrypoint.co.uk/events/cleethorpes-new-years-day-10k-2027-kindly-sponsored-by-timber-specialists-X8NGMOLx0nO2lYr" },
  { slug: "clowbridge-5k-nyd", name: "Clowbridge 5K New Year's Day", distances: ["5K", "Trail"], place: "Clowbridge Reservoir, Burnley", town: "burnley", date: "2027-01-01", month: 1, url: "https://www.sientries.co.uk/event/clowbridge-5k-nyd-2027" },
  { slug: "knacker-cracker", name: "Knacker Cracker", distances: ["10K", "Trail"], place: "Box Hill, Surrey", town: "epsom", date: "2027-01-01", month: 1, url: "https://www.letsdothis.com/gb/e/knacker-cracker-2027" },
  { slug: "new-ash-green-10k", name: "New Ash Green 10K", distances: ["10K"], place: "New Ash Green, Kent", town: "maidstone", date: "2027-01-01", month: 1, url: "https://www.letsdothis.com/gb/e/new-ash-green-10k-2027" },
  { slug: "saturn-new-years-day-run", name: "New Year's Day Run, Staines", distances: ["7-hour lapped run", "5K to marathon"], place: "Thames path, Staines-upon-Thames", town: "slough", county: "Surrey", date: "2027-01-01", month: 1, url: "https://www.letsdothis.com/gb/e/new-years-day-run-2027" },
  { slug: "serpentine-new-years-day-10k", name: "Serpentine New Year's Day 10K", distances: ["10K", "3K fun run"], place: "Hyde Park, London", town: "london", date: "2027-01-01", month: 1, url: "https://www.serpentine.org.uk/nyd10k/" },
  { slug: "wymondham-new-years-day-10k", name: "Wymondham New Year's Day 10K", distances: ["10K"], place: "Wymondham, Norfolk", town: "norwich", date: "2027-01-01", month: 1, url: "https://totalracetiming.co.uk/race/713" },
  { slug: "run-aintree", name: "Run Aintree Half Marathon, 10K & 5K", distances: ["Half marathon", "10K", "5K"], place: "Aintree Racecourse, Liverpool", town: "liverpool", date: "2027-01-03", month: 1, url: "https://www.runthrough.co.uk/event/run-aintree-half-marathon-10k-5k-january-2027" },
  { slug: "victoria-park-half", name: "Victoria Park Half Marathon, 10K & 5K", distances: ["Half marathon", "10K", "5K"], place: "Victoria Park, London", town: "london", date: "2027-01-10", month: 1, url: "https://www.runthrough.co.uk/event/victoria-park-half-marathon-10k-5k-january-2027" },
  { slug: "run-heaton-park", name: "Run Heaton Park Half Marathon, 10K & 5K", distances: ["Half marathon", "10K", "5K"], place: "Heaton Park, Manchester", town: "manchester", date: "2027-01-17", month: 1, url: "https://www.runthrough.co.uk/event/run-heaton-park-5k-10k-half-marathon-junior-race-january-2027" },
  { slug: "warwick-half", name: "Warwick Half Marathon", distances: ["Half marathon"], place: "Warwick", town: "stratford-upon-avon", date: "2027-01-31", month: 1, url: "https://www.runthrough.co.uk/event/warwick-half-marathon-january-2027" },
  { slug: "dorney-lake-half", name: "Run Dorney Lake Half Marathon, 10K & 5K", distances: ["Half marathon", "10K", "5K"], place: "Dorney Lake, near Windsor", town: "slough", county: "Buckinghamshire", date: "2027-02-06", month: 2, url: "https://www.runthrough.co.uk/event/run-dorney-lake-half-marathon-10k-5k-february-2027" },
  { slug: "tatton-park-10k", name: "Tatton Park 5K & 10K", distances: ["10K", "5K"], place: "Tatton Park, Knutsford", town: "macclesfield", date: "2027-02-06", month: 2, url: "https://www.runthrough.co.uk/event/tatton-park-5k-10k-february-2027" },
  { slug: "leicester-10k", name: "Leicester 10K", distances: ["10K"], place: "Leicester", town: "leicester", date: "2027-02-07", month: 2, url: "https://www.runforall.com/events/10k/leicester-10k/" },
  { slug: "wolverhampton-10k", name: "Wolverhampton 10K", distances: ["10K"], place: "Wolverhampton", town: "wolverhampton", date: "2027-02-07", month: 2, url: "https://www.runthrough.co.uk/event/wolverhampton-10k-february-2027" },
  { slug: "carsington-water-half", name: "Carsington Water Half Marathon & 10K", distances: ["Half marathon", "10K"], place: "Carsington Water, Derbyshire", town: "derby", date: "2027-02-13", month: 2, url: "https://www.runthrough.co.uk/event/carsington-water-half-marathon-10k-february-2027" },
  { slug: "birmingham-running-festival", name: "Birmingham Running Festival", distances: ["Half marathon", "10K", "5K"], place: "Sutton Park, Sutton Coldfield", town: "birmingham", date: "2027-02-14", month: 2, url: "https://www.runthrough.co.uk/event/birmingham-running-festival-february-2027" },
  { slug: "monsal-metric-marathon", name: "Monsal Metric Marathon and Half Marathon", distances: ["Metric marathon (26.2km)", "Half marathon", "Trail"], place: "Bakewell, Derbyshire", town: "chesterfield", date: "2027-02-14", month: 2, url: "https://www.nice-work.org.uk/e/monsal-metric-marathon-and-half-marathon-15635" },
  { slug: "richmond-park-half", name: "Richmond Park Half Marathon", distances: ["Half marathon"], place: "Richmond Park, London", town: "london", date: "2027-02-14", month: 2, url: "https://www.runthrough.co.uk/event/richmond-park-half-marathon-february-2027" },
  { slug: "stanley-park-half", name: "Stanley Park 10K & Half Marathon", distances: ["Half marathon", "10K"], place: "Stanley Park, Anfield, Liverpool", town: "liverpool", date: "2027-02-27", month: 2, url: "https://www.runthrough.co.uk/event/stanley-park-10k-half-marathon-february-2027" },
  { slug: "bradford-10k", name: "Bradford 10K", distances: ["10K"], place: "Bradford", town: "bradford", date: "2027-02-28", month: 2, url: "https://www.runforall.com/events/10k/bradford-10k/" },
  { slug: "brighton-half", name: "Brighton Half Marathon", distances: ["Half marathon"], place: "Brighton", town: "brighton", date: "2027-02-28", month: 2, url: "https://brightonhalfmarathon.com/" },
  { slug: "city-of-newport-half", name: "City of Newport Half Marathon", distances: ["Half marathon"], place: "Newport", town: "newport", date: "2027-02-28", month: 2, url: "https://cityofnewporthalfmarathon.com/" },
  { slug: "leicestershire-half", name: "Leicestershire Half Marathon", distances: ["Half marathon"], place: "Leicestershire", town: "leicester", date: "2027-02-28", month: 2, url: "https://www.runthrough.co.uk/event/leicestershire-half-marathon-february-2027" },
  { slug: "regents-park-10k", name: "Regent's Park 5K & 10K", distances: ["10K", "5K"], place: "Regent's Park, London", town: "london", date: "2027-02-28", month: 2, url: "https://www.runthrough.co.uk/event/regents-park-5k-10k-february-2027" },
  { slug: "tunbridge-wells-half", name: "Tunbridge Wells Half Marathon", distances: ["Half marathon"], place: "Tunbridge Wells", town: "tunbridge-wells", date: "2027-02-28", month: 2, url: "https://www.nice-work.org.uk/e/the-hendy-tunbridge-wells-half-marathon-9201" },
  { slug: "middlesbrough-half", name: "Middlesbrough Half Marathon", distances: ["Half marathon"], place: "Middlesbrough", town: "middlesbrough", date: "2027-03-07", month: 3, url: "https://www.runthrough.co.uk/event/middlesbrough-half-marathon-presented-by-science-in-sport-march-2027" },
  { slug: "oundle-20", name: "Oundle 20 Mile, 10K and 5K", distances: ["20 miles", "10K", "5K"], place: "Oundle", town: "peterborough", county: "Northamptonshire", date: "2027-03-07", month: 3, url: "https://www.nice-work.org.uk/e/oundle-20-mile-10k-and-5k-9015" },
  { slug: "bath-half", name: "Bath Half", distances: ["Half marathon"], place: "Bath", town: "bath", date: "2027-03-14", month: 3, url: "https://www.londonmarathonevents.co.uk/bath-half" },
  { slug: "cambridge-half", name: "Cambridge Half Marathon", distances: ["Half marathon"], place: "Cambridge", town: "cambridge", date: "2027-03-14", month: 3, url: "https://www.cambridgehalfmarathon.com/" },
  { slug: "colchester-half", name: "Colchester Half Marathon", distances: ["Half marathon"], place: "Colchester", town: "colchester", date: "2027-03-14", month: 3, url: "https://www.nice-work.org.uk/e/colchester-half-marathon-9598" },
  { slug: "inverness-half", name: "Inverness Half Marathon", distances: ["Half marathon", "5K"], place: "Bught Park, Inverness", town: "inverness", date: "2027-03-14", month: 3, url: "https://caledoniangroupevents.co.uk/inverness-half-marathon" },
  { slug: "kettering-half", name: "Kettering Half Marathon & 5K", distances: ["Half marathon", "5K"], place: "Kettering", town: "kettering", date: "2027-03-14", month: 3, url: "https://www.runthrough.co.uk/event/kettering-half-marathon-5k-march-2027" },
  { slug: "liverpool-half", name: "Liverpool Half Marathon", distances: ["Half marathon", "10 miles"], place: "Liverpool", town: "liverpool", date: "2027-03-14", month: 3, url: "https://www.btrliverpool.com/events/liverpool-half-marathon-and-10-mile" },
  { slug: "sherwood-pines-20", name: "Sherwood Pines 20 Mile, Half Marathon and 10K", distances: ["20 miles", "Half marathon", "10K", "Trail"], place: "Sherwood Pines", town: "mansfield", date: "2027-03-14", month: 3, url: "https://www.nice-work.org.uk/e/sherwood-pines-20-mile-half-marathon-and-10k-8994" },
  { slug: "gloucester-half", name: "Gloucester Half Marathon & 10K", distances: ["Half marathon", "10K"], place: "Gloucester Park, Gloucester", town: "gloucester", date: "2027-03-21", month: 3, url: "https://www.runthrough.co.uk/event/gloucester-half-marathon-10k-presented-by-trek-march-2027" },
  { slug: "hastings-half", name: "Hastings Half Marathon", distances: ["Half marathon"], place: "Hastings", town: "hastings", date: "2027-03-21", month: 3, url: "https://www.nice-work.org.uk/e/hastings-half-marathon-13433" },
  { slug: "newcastle-town-moor-half", name: "Newcastle Town Moor Half Marathon & 10K", distances: ["Half marathon", "10K", "5K"], place: "Town Moor, Newcastle", town: "newcastle", date: "2027-10-10", month: 10, url: "https://www.runthrough.co.uk/event/newcastle-town-moor-half-marathon-10k-5k-junior-race-october-2027" },
  { slug: "reading-half", name: "Reading Half Marathon", distances: ["Half marathon"], place: "Reading", town: "reading", date: "2027-03-21", month: 3, url: "https://www.readinghalfmarathon.com/" },
  { slug: "swansea-half", name: "Swansea Half Marathon", distances: ["Half marathon"], place: "Swansea", town: "swansea", date: "2027-03-21", month: 3, url: "https://www.swanseahalfmarathon.co.uk/" },
  { slug: "leeds-running-festival", name: "Leeds Running Festival", distances: ["Half marathon", "10K", "5K"], place: "Leeds", town: "leeds", date: "2027-03-28", month: 3, url: "https://www.runthrough.co.uk/event/leeds-running-festival-march-2027" },
  { slug: "brighton-marathon", name: "Brighton Marathon Weekend", distances: ["Marathon", "10K"], place: "Brighton", town: "brighton", date: "2027-04-04", month: 4, url: "https://www.londonmarathonevents.co.uk/brighton-marathon-weekend" },
  { slug: "lincoln-10k", name: "City of Lincoln 10K", distances: ["10K"], place: "Lincoln", town: "lincoln", date: "2027-04-04", month: 4, url: "https://www.runforall.com/events/10k/city-of-lincoln-10k/" },
  { slug: "london-landmarks-half", name: "London Landmarks Half Marathon", distances: ["Half marathon"], place: "Central London", town: "london", date: "2027-04-04", month: 4, url: "https://www.llhm.co.uk/" },
  { slug: "lydd-half", name: "Lydd Half Marathon and 20 Mile", distances: ["20 miles", "Half marathon"], place: "Lydd, Kent", town: "hastings", county: "Kent", date: "2027-04-04", month: 4, url: "https://www.nice-work.org.uk/e/brett-lydd-half-marathon-and-20-mile-9046" },
  { slug: "sheffield-half", name: "Sheffield Half Marathon", distances: ["Half marathon"], place: "Sheffield", town: "sheffield", date: "2027-04-04", month: 4, url: "https://www.runforall.com/events/half-marathon/sheffield-half-marathon/" },
  { slug: "st-andrews-brewco-fife-run", name: "St Andrews Brewing Co Fife Run", distances: ["19.5 miles"], place: "Dundee to St Andrews", town: "dundee", date: "2027-04-10", month: 4, url: "https://www.fitlikejoggers.com/brewdogrun" },
  { slug: "coventry-half", name: "Coventry Half Marathon", distances: ["Half marathon"], place: "Coventry", town: "coventry", date: "2027-04-11", month: 4, url: "https://www.runforall.com/events/half-marathon/coventry-half-marathon" },
  { slug: "manchester-marathon", name: "Manchester Marathon", distances: ["Marathon"], place: "Manchester", town: "manchester", date: "2027-04-18", month: 4, url: "https://www.manchestermarathon.co.uk/" },
  { slug: "newport-marathon", name: "ABP Newport Marathon Festival", distances: ["Marathon", "Half marathon", "10K"], place: "Newport", town: "newport", date: "2027-04-18", month: 4, url: "https://newportwalesmarathon.co.uk/" },
  { slug: "seaford-half", name: "Seaford Martello Half Marathon", distances: ["Half marathon"], place: "Seaford", town: "eastbourne", date: "2027-04-18", month: 4, url: "https://www.nice-work.org.uk/e/seaford-martello-half-marathon-12577" },
  { slug: "delamere-forest-trail", name: "Delamere Forest 21K & 42K", distances: ["Marathon", "Half marathon", "Trail"], place: "Delamere Forest, Cheshire", town: "chester", date: "2027-04-25", month: 4, url: "https://www.runthrough.co.uk/event/delamere-forest-21k-and-42k-april-2027" },
  { slug: "london-marathon", name: "London Marathon", distances: ["Marathon"], place: "London, over two days", town: "london", date: "2027-04-25", month: 4, url: "https://www.londonmarathonevents.co.uk/london-marathon" },
  { slug: "shakespeare-marathon", name: "Shakespeare Marathon & Half Marathon", distances: ["Marathon", "Half marathon"], place: "Stratford-upon-Avon", town: "stratford-upon-avon", date: "2027-04-25", month: 4, url: "https://www.runthrough.co.uk/event/shakespeare-marathon-half-marathon-april-2027" },
  { slug: "tissington-trail-marathon", name: "Tissington Trail Marathon and Half Marathon", distances: ["Marathon", "Half marathon", "Trail"], place: "Ashbourne, Derbyshire", town: "derby", date: "2027-04-25", month: 4, url: "https://www.nice-work.org.uk/e/tissington-trail-marathon-and-half-marathon-9140" },
  { slug: "mid-sussex-marathon", name: "Mid Sussex Marathon Weekend", distances: ["Marathon (over three days)"], place: "Mid Sussex", town: "crawley", date: "2027-05-01", month: 5, url: "https://www.nice-work.org.uk/e/mid-sussex-marathon-weekend-9602" },
  { slug: "run-balmoral", name: "Run Balmoral", distances: ["10K", "Trail"], place: "Balmoral Estate, Royal Deeside", town: "aberdeen", county: "Aberdeenshire", date: "2027-05-01", month: 5, url: "https://www.runbalmoral.com/" },
  { slug: "belfast-marathon", name: "Belfast City Marathon", distances: ["Marathon", "Team relay"], place: "Belfast", town: "belfast", date: "2027-05-02", month: 5, url: "https://belfastcitymarathon.com/" },
  { slug: "gear-10k", name: "GEAR 10K (Great East Anglia Run)", distances: ["10K"], place: "King's Lynn", town: "kings-lynn", date: "2027-05-02", month: 5, url: "https://www.runforall.com/events/10k/gear-10k/" },
  { slug: "great-birmingham-run", name: "Great Birmingham Run", distances: ["Half marathon", "10K"], place: "Birmingham", town: "birmingham", date: "2027-05-02", month: 5, url: "https://www.greatrun.org/events/great-birmingham-run/" },
  { slug: "mk-marathon", name: "MK Marathon", distances: ["Marathon", "Half marathon"], place: "Milton Keynes", town: "milton-keynes", date: "2027-05-02", month: 5, url: "https://mkmarathon.com/" },
  { slug: "newcastle-gateshead-marathon", name: "Newcastle-Gateshead Marathon", distances: ["Marathon", "Half marathon", "10K"], place: "Newcastle and Gateshead", town: "newcastle", date: "2027-05-02", month: 5, url: "https://www.runthrough.co.uk/event/newcastle-gateshead-marathon-half-marathon-10k-may-2027" },
  { slug: "great-bristol-run", name: "Great Bristol Run", distances: ["Half marathon", "10K"], place: "Bristol", town: "bristol", date: "2027-05-09", month: 5, url: "https://www.greatrun.org/events/great-bristol-run/" },
  { slug: "leeds-half", name: "Leeds Half Marathon", distances: ["Half marathon"], place: "Leeds", town: "leeds", date: "2027-05-09", month: 5, url: "https://runforall.com/events/half-marathon/leeds-half-marathon" },
  { slug: "leeds-marathon", name: "Rob Burrow Leeds Marathon", distances: ["Marathon"], place: "Leeds", town: "leeds", date: "2027-05-09", month: 5, url: "https://www.runforall.com/events/marathon/leeds-marathon/" },
  { slug: "barry-island-10k", name: "Barry Island 10K", distances: ["10K"], place: "Barry Island", town: "cardiff", date: "2027-05-16", month: 5, url: "https://www.run4wales.org/event/barry-island-10k/" },
  { slug: "chester-half", name: "Chester Half Marathon", distances: ["Half marathon"], place: "Chester", town: "chester", date: "2027-05-16", month: 5, url: "https://www.runthrough.co.uk/event/chester-half-marathon-may-2027" },
  { slug: "chislehurst-half", name: "Chislehurst Half Marathon and 10K", distances: ["Half marathon", "10K"], place: "Chislehurst, London", town: "london", date: "2027-05-16", month: 5, url: "https://www.nice-work.org.uk/e/the-maypole-project-chislehurst-half-marathon-and-10k-12399" },
  { slug: "hackney-half", name: "Hackney Half", distances: ["Half marathon"], place: "Hackney, London", town: "london", date: "2027-05-16", month: 5, url: "https://www.hackneymoves.com/" },
  { slug: "plymouth-half", name: "Run Plymouth Half Marathon & 10K", distances: ["Half marathon", "10K"], place: "Plymouth", town: "plymouth", date: "2027-05-16", month: 5, url: "https://runplymouth.co.uk/" },
  { slug: "rye-half", name: "Rye Half Marathon and 10K", distances: ["Half marathon", "10K"], place: "Rye", town: "hastings", date: "2027-05-16", month: 5, url: "https://www.nice-work.org.uk/e/rye-half-marathon-and-10k-9142" },
  { slug: "great-manchester-run", name: "Great Manchester Run", distances: ["Half marathon", "10K"], place: "Manchester", town: "manchester", date: "2027-05-23", month: 5, url: "https://www.greatrun.org/events/great-manchester-run/" },
  { slug: "nottingham-10k", name: "Nottingham 10K", distances: ["10K"], place: "Nottingham", town: "nottingham", date: "2027-05-23", month: 5, url: "https://www.runforall.com/events/10k/nottingham-10k/" },
  { slug: "edinburgh-marathon-festival", name: "Edinburgh Marathon Festival", distances: ["Marathon", "Half marathon", "10K"], place: "Edinburgh", town: "edinburgh", date: "2027-05-30", month: 5, url: "https://www.edinburghmarathon.com/" },
  { slug: "brewdog-summer-run", name: "BrewDog Summer Run (fun run)", distances: ["21 miles", "15 miles"], place: "Aberdeen to Ellon", town: "aberdeen", date: "2027-06-05", month: 6, url: "https://www.fitlikejoggers.com/brewdogrun" },
  { slug: "run-redditch", name: "Run Redditch 10K & Half Marathon", distances: ["Half marathon", "10K"], place: "Redditch", town: "redditch", date: "2027-06-06", month: 6, url: "https://www.runthrough.co.uk/event/run-redditch-half-marathon-10k-june-2027" },
  { slug: "wendover-woods-half", name: "Wendover Woods Half Marathon, 10K and 5K", distances: ["Half marathon", "10K", "5K", "Trail"], place: "Wendover Woods", town: "aylesbury", date: "2027-06-06", month: 6, url: "https://www.nice-work.org.uk/e/wendover-woods-half-marathon-10k-and-5k-13866" },
  { slug: "leeds-10k", name: "Leeds 10K", distances: ["10K"], place: "Leeds", town: "leeds", date: "2027-06-13", month: 6, url: "https://www.runforall.com/events/10k/leeds-10k/" },
  { slug: "southend-half", name: "Southend Half Marathon", distances: ["Half marathon"], place: "Southend-on-Sea", town: "southend-on-sea", date: "2027-06-13", month: 6, url: "https://www.nice-work.org.uk/e/southend-half-marathon-14472" },
  { slug: "belfast-womens-10k", name: "Belfast City Women's 10K", distances: ["10K"], place: "Belfast", town: "belfast", date: "2027-06-20", month: 6, url: "https://belfastcitymarathon.com/" },
  { slug: "morpeth-10k", name: "Morpeth 10K", distances: ["10K"], place: "Morpeth, Northumberland", town: "newcastle", county: "Northumberland", date: "2027-06-27", month: 6, url: "https://www.runthrough.co.uk/event/morpeth10k-june-2027" },
  { slug: "porthcawl-10k", name: "Porthcawl 10K", distances: ["10K"], place: "Porthcawl", town: "bridgend", date: "2027-06-27", month: 6, url: "https://www.run4wales.org/event/porthcawl-10k/" },
  { slug: "tittesworth-water-trail", name: "Tittesworth Water 10K, 22K & 50K", distances: ["Ultra", "10K", "Trail"], place: "Tittesworth Water, Staffordshire", town: "stoke-on-trent", date: "2027-07-04", month: 7, url: "https://www.runthrough.co.uk/event/tittesworth-water-10k-22k-50k-july-2027" },
  { slug: "newcastle-summer-half", name: "Newcastle Half Marathon & 10K", distances: ["Half marathon", "10K"], place: "Newcastle", town: "newcastle", date: "2027-07-11", month: 7, url: "https://www.runthrough.co.uk/event/newcastle-half-marathon-10k-july-2027" },
  { slug: "snowdonia-trail-marathon", name: "Snowdonia Trail Marathon Eryri", distances: ["Ultra", "Marathon", "Half marathon", "10K", "Trail"], place: "Llanberis", town: "bangor-wales", date: "2027-07-11", month: 7, url: "https://alwaysaimhighevents.com/events/snowdonia-trail-marathon-eryri" },
  { slug: "stockport-10k", name: "Stockport 10K", distances: ["10K"], place: "Stockport", town: "stockport", date: "2027-07-18", month: 7, url: "https://www.runthrough.co.uk/event/stockport-10k-july-2027" },
  { slug: "derby-running-festival", name: "Derby Running Festival", distances: ["Half marathon", "10K", "5K"], place: "Derby", town: "derby", date: "2027-08-01", month: 8, url: "https://www.runthrough.co.uk/event/derby-running-festival-10k-half-marathon-august-2027" },
  { slug: "york-10k", name: "York 10K", distances: ["10K"], place: "York", town: "york", date: "2027-08-01", month: 8, url: "https://www.runforall.com/events/10k/york-10k/" },
  { slug: "solihull-half", name: "Solihull Half Marathon & 5K", distances: ["Half marathon", "5K"], place: "Solihull", town: "solihull", date: "2027-08-08", month: 8, url: "https://www.runthrough.co.uk/event/solihull-half-marathon-5k-august-2027" },
  { slug: "clacton-half", name: "Clacton Half Marathon and 10K", distances: ["Half marathon", "10K"], place: "Clacton-on-Sea", town: "colchester", date: "2027-08-22", month: 8, url: "https://www.nice-work.org.uk/e/clacton-half-marathon-and-10k-9450" },
  { slug: "big-half", name: "The Big Half", distances: ["Half marathon"], place: "London", town: "london", date: "2027-09-05", month: 9, url: "https://www.londonmarathonevents.co.uk/big-half" },
  { slug: "cdf-10k", name: "CDF 10K", distances: ["10K"], place: "Cardiff", town: "cardiff", date: "2027-09-05", month: 9, url: "https://www.run4wales.org/event/cardiff-10k/" },
  { slug: "great-north-run", name: "Great North Run", distances: ["Half marathon"], place: "Newcastle to South Shields", town: "newcastle", date: "2027-09-12", month: 9, url: "https://www.greatrun.org/events/great-north-run/" },
  { slug: "mansfield-10k", name: "Mansfield 10K", distances: ["10K"], place: "Mansfield", town: "mansfield", date: "2027-09-12", month: 9, url: "https://www.runthrough.co.uk/event/mansfield-10k-september-2027" },
  { slug: "ladybower-trails", name: "Ladybower Reservoir Trails 21K & 52K", distances: ["Ultra", "Half marathon", "Trail"], place: "Ladybower Reservoir, Peak District", town: "sheffield", county: "Derbyshire", date: "2027-09-18", month: 9, url: "https://www.runthrough.co.uk/event/ladybower-reservoir-trails-21k-52k-september-2027" },
  { slug: "ealing-half", name: "Ealing Half Marathon", distances: ["Half marathon", "5K"], place: "Ealing, London", town: "london", date: "2027-09-26", month: 9, url: "https://ealinghalfmarathon.com/" },
  { slug: "folkestone-half", name: "Folkestone Rotary Half Marathon", distances: ["Half marathon"], place: "Folkestone", town: "canterbury", date: "2027-09-26", month: 9, url: "https://www.nice-work.org.uk/e/folkestone-rotary-half-marathon-9459" },
  { slug: "ipswich-half", name: "Ipswich Half Marathon", distances: ["Half marathon"], place: "Ipswich", town: "ipswich", date: "2027-09-26", month: 9, url: "https://www.runforall.com/events/half-marathon/ipswich-half-marathon/" },
  { slug: "loch-ness-marathon", name: "Loch Ness Marathon", distances: ["Marathon", "10K", "5K"], place: "Loch Ness to Inverness", town: "inverness", date: "2027-09-26", month: 9, url: "https://www.lochnessmarathon.com/" },
  { slug: "robin-hood-half", name: "Robin Hood Half Marathon", distances: ["Half marathon"], place: "Nottingham", town: "nottingham", date: "2027-09-26", month: 9, url: "https://www.robinhoodhalfmarathon.co.uk/" },
  { slug: "sheffield-10k", name: "Sheffield 10K", distances: ["10K"], place: "Sheffield", town: "sheffield", date: "2027-09-26", month: 9, url: "https://www.runforall.com/events/10k/sheffield-10k/" },
  { slug: "cardiff-half", name: "Cardiff Half Marathon", distances: ["Half marathon"], place: "Cardiff", town: "cardiff", date: "2027-10-03", month: 10, url: "https://www.cardiffhalfmarathon.co.uk/" },
  { slug: "everton-10k", name: "Everton 10K", distances: ["10K"], place: "Liverpool", town: "liverpool", date: "2027-10-03", month: 10, url: "https://www.runthrough.co.uk/event/everton-10k-october-2027" },
  { slug: "great-scottish-run", name: "Great Scottish Run", distances: ["Half marathon", "10K"], place: "Glasgow", town: "glasgow", date: "2027-10-03", month: 10, url: "https://www.greatrun.org/events/great-scottish-run/" },
  { slug: "lincoln-half", name: "Lincoln Half Marathon", distances: ["Half marathon"], place: "Lincoln", town: "lincoln", date: "2027-10-03", month: 10, url: "https://www.runforall.com/events/half-marathon/lincoln-half-marathon/" },
  { slug: "st-helena-half", name: "St Helena Hospice Half Marathon and 10K", distances: ["Half marathon", "10K"], place: "Colchester", town: "colchester", date: "2027-10-03", month: 10, url: "https://www.nice-work.org.uk/e/st-helena-hospice-half-marathon-and-10k-12792" },
  { slug: "chelmsford-marathon", name: "Chelmsford Marathon and Half Marathon", distances: ["Marathon", "Half marathon"], place: "Chelmsford", town: "chelmsford", date: "2027-10-10", month: 10, url: "https://www.nice-work.org.uk/races/the-chelmsford-marathon" },
  { slug: "chester-marathon", name: "Chester Marathon", distances: ["Marathon"], place: "Chester", town: "chester", date: "2027-10-10", month: 10, url: "https://www.activeleisureevents.co.uk/marathon" },
  { slug: "oxford-half", name: "Oxford Half", distances: ["Half marathon"], place: "Oxford", town: "oxford", date: "2027-10-10", month: 10, url: "https://www.oxfordhalf.com/" },
  { slug: "royal-parks-half", name: "Royal Parks Half Marathon", distances: ["Half marathon"], place: "Hyde Park, London", town: "london", date: "2027-10-10", month: 10, url: "https://www.royalparkshalf.com/" },
  { slug: "run-leicester", name: "Run Leicester Half Marathon and 10K", distances: ["Half marathon", "10K"], place: "Leicester", town: "leicester", date: "2027-10-10", month: 10, url: "https://loros.co.uk/runleicester" },
  { slug: "bedgebury-half", name: "Bedgebury Forest Half Marathon and 10K", distances: ["Half marathon", "10K", "Trail"], place: "Bedgebury Forest, Kent", town: "tunbridge-wells", date: "2027-10-17", month: 10, url: "https://www.nice-work.org.uk/e/bedgebury-forest-half-marathon-and-10k-9257" },
  { slug: "great-south-run", name: "Great South Run", distances: ["10 miles", "5K"], place: "Portsmouth", town: "portsmouth", date: "2027-10-17", month: 10, url: "https://www.greatrun.org/events/great-south-run/" },
  { slug: "jarrow-10k", name: "Jarrow 10K", distances: ["10K"], place: "Jarrow, South Tyneside", town: "gateshead", date: "2027-10-17", month: 10, url: "https://www.runthrough.co.uk/event/jarrow-10k-october-2027" },
  { slug: "yorkshire-coast-10k", name: "Yorkshire Coast 10K", distances: ["10K"], place: "Scarborough", town: "scarborough", date: "2027-10-17", month: 10, url: "https://www.runforall.com/events/10k/yorkshire-coast-10k/" },
  { slug: "yorkshire-marathon", name: "Yorkshire Marathon", distances: ["Marathon", "10 miles"], place: "York", town: "york", date: "2027-10-17", month: 10, url: "https://runforall.com/events/marathon/yorkshire-marathon" },
  { slug: "beachy-head-marathon", name: "Beachy Head Marathon", distances: ["Marathon", "Trail"], place: "Eastbourne", town: "eastbourne", date: "2027-10-23", month: 10, url: "https://www.visiteastbourne.com/marathon/enter/marathon" },
  { slug: "abingdon-marathon", name: "Abingdon Marathon", distances: ["Marathon"], place: "Abingdon", town: "oxford", date: "2027-10-24", month: 10, url: "https://www.abingdonmarathon.org.uk/" },
  { slug: "sunderland-10k", name: "Sunderland 10K", distances: ["10K"], place: "Sunderland", town: "sunderland", date: "2027-11-28", month: 11, url: "https://www.runthrough.co.uk/event/sunderland-november-2027" },
  { slug: "darlington-half", name: "Darlington Half Marathon", distances: ["Half marathon"], place: "Darlington", town: "darlington", date: "2027-12-05", month: 12, url: "https://www.runthrough.co.uk/event/darlington-december-2027" },
];

/** Every race we list. A race with several dates a year appears once; use upcomingRaces() or getRace() for its next one. */
export const RACES: Race[] = [
  ...FIRST_RACES.map((r) => (EXTRA_DATES[r.slug] ? { ...r, more: EXTRA_DATES[r.slug] } : r)),
  ...ORGANISER_RACES,
];

const UK_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" });

/** Each date of a race as a race of its own, soonest first. */
export function raceEditions(r: Race): Race[] {
  if (!r.date || !r.more?.length) return [r];
  return [{ date: r.date, url: r.url }, ...r.more]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({ ...r, ...e, month: Number(e.date.slice(5, 7)) }));
}

/** A race set to its next date, or to its last one once they have all been run. */
export function nextEdition(r: Race, now = new Date()): Race {
  const all = raceEditions(r);
  const today = UK_DAY.format(now);
  return all.find((e) => !e.date || e.date >= today) ?? all[all.length - 1];
}

/** Dates still to come after the one a race is set to. */
export const laterDates = (r: Race) => raceEditions(r).filter((e) => e.date! > (r.date ?? ""));

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Sun 18 Apr 2027" for a published date, "Usually May" otherwise. */
export function raceWhen(r: Race) {
  if (!r.date) return `Usually ${MONTHS[r.month - 1]}`;
  const d = new Date(`${r.date}T12:00:00Z`);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
}

/** Races still to come, soonest first. Undated races sit in their usual month. */
export function upcomingRaces(now = new Date()): Race[] {
  const today = UK_DAY.format(now);
  const key = (r: Race) => r.date ?? `${now.getUTCFullYear() + (r.month < now.getUTCMonth() + 1 ? 1 : 0)}-${String(r.month).padStart(2, "0")}-15`;
  return RACES.map((r) => nextEdition(r, now)).filter((r) => !r.date || r.date >= today).sort((a, b) => key(a).localeCompare(key(b)) || a.name.localeCompare(b.name));
}

/** Every date still to come, soonest first: a race that runs more than once shows once for each date. */
export const upcomingDates = (now = new Date()) =>
  upcomingRaces(now).flatMap((r) => [r, ...laterDates(r)]).filter((r) => r.date).sort((a, b) => a.date!.localeCompare(b.date!) || a.name.localeCompare(b.name));

export const RACE_RADIUS = 30;

/** Town race pages (/locations/<town>/races) look closer in than the race lists on other pages. */
export const TOWN_RACE_RADIUS = 20;

/** Upcoming races starting within RACE_RADIUS miles of a town, soonest first. */
export function racesNear(city: City, now = new Date(), radius = RACE_RADIUS): Race[] {
  return upcomingRaces(now).filter((r) => {
    const t = CITIES.find((c) => c.slug === r.town);
    return t && milesBetween(city, t) <= radius;
  });
}

/**
 * Whether a town's race page is worth indexing: at least five races near it, two of them starting in or nearest to
 * the town itself. Without the second rule, neighbouring towns would all publish the same list.
 */
export function townRacesIndexable(city: City, now = new Date()) {
  const near = racesNear(city, now, TOWN_RACE_RADIUS);
  return near.length >= 5 && near.filter((r) => r.town === city.slug).length >= 2;
}

// ---------------------------------------------------------------------------------------------
// Countdown maths for the race pages. Dates are handled as UK calendar days (noon UTC avoids clock changes).

const DAY = 86_400_000;
const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
/** Today's date in the UK, as yyyy-mm-dd. */
export const ukToday = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: "Europe/London" });

export const getRace = (slug: string) => {
  const r = RACES.find((x) => x.slug === slug);
  return r && nextEdition(r);
};
export const hasHalf = (r: Race) => r.distances.some((d) => /half/i.test(d));
export const raceYear = (r: Race) => (r.date ? r.date.slice(0, 4) : undefined);

/**
 * The year most of a list's races are in, for titles. In December the next race is often still this year while nearly
 * all the rest (and everyone searching) are on next year's.
 */
export function mainYear(races: Race[]): string | undefined {
  const n: Record<string, number> = {};
  for (const r of races) if (r.date) n[raceYear(r)!] = (n[raceYear(r)!] ?? 0) + 1;
  return Object.keys(n).sort((a, b) => n[b] - n[a] || b.localeCompare(a))[0];
}

/** Length of the LocalPT half marathon plan. Week 12 is race week. */
export const PLAN_WEEKS = 12;

/** "Sunday 14 March 2027" for a yyyy-mm-dd date. */
export function longDate(isoDate: string) {
  return day(isoDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(",", "");
}

/** "Mon 21 Dec" style label for a yyyy-mm-dd date. */
export function shortDate(isoDate: string, withYear = false) {
  return day(isoDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" });
}

/**
 * The 12-week plan laid against a race: week 1 starts on the Monday 11 weeks before race week,
 * so week 12 is the week of the race. Only for races with a published date.
 */
export function planWeeks(r: Race): { week: number; start: string }[] {
  if (!r.date) return [];
  const race = day(r.date);
  const raceMonday = new Date(race.getTime() - ((race.getUTCDay() + 6) % 7) * DAY);
  return Array.from({ length: PLAN_WEEKS }, (_, i) => ({ week: i + 1, start: iso(new Date(raceMonday.getTime() - (PLAN_WEEKS - 1 - i) * 7 * DAY)) }));
}

export type Countdown = {
  /** Whole days until race day (0 on the day). Negative once it has been run. */
  days: number;
  /** Full weeks until race day. */
  weeks: number;
  /** Monday that week 1 of a 12-week plan starts. */
  planStart: string;
  /** Which plan week it is today (1-12), 0 before week 1, or 13 once the race is over. */
  planWeek: number;
};

export function countdown(r: Race, now = new Date()): Countdown | null {
  if (!r.date) return null;
  const today = day(ukToday(now));
  const days = Math.round((day(r.date).getTime() - today.getTime()) / DAY);
  const weeks = planWeeks(r);
  const todayIso = iso(today);
  let planWeek = 0;
  for (const w of weeks) if (w.start <= todayIso) planWeek = w.week;
  if (days < 0) planWeek = 13;
  return { days, weeks: Math.floor(Math.max(days, 0) / 7), planStart: weeks[0].start, planWeek };
}

/** Races whose 12-week start date falls in the next `within` days (or started up to a week ago). */
export function startingSoon(now = new Date(), within = 21): Race[] {
  return upcomingRaces(now).filter((r) => {
    const c = countdown(r, now);
    if (!c) return false;
    const toStart = Math.round((day(c.planStart).getTime() - day(ukToday(now)).getTime()) / DAY);
    return toStart >= -7 && toStart <= within;
  });
}

/**
 * Race finder pages under /races: by distance, by nation, by county and by month. A page is only indexed (and in the
 * sitemap) while it has MIN_RACES_PER_HUB upcoming races, so none is a thin page. As the race list grows,
 * more month and nation pages switch on by themselves.
 */
export type RaceHub = { slug: string; kind: "type" | "nation" | "county" | "month" | "holiday"; name: string; heading: string; match: (r: Race) => boolean };
export const MIN_RACES_PER_HUB = 5;

const isDist = (re: RegExp) => (r: Race) => r.distances.some((d) => re.test(d));
const TYPES: RaceHub[] = [
  { slug: "half-marathons", kind: "type", name: "Half marathons", heading: "Half marathons in the UK", match: isDist(/^half marathon$/i) },
  { slug: "marathons", kind: "type", name: "Marathons", heading: "Marathons in the UK", match: isDist(/^marathon$/i) },
  { slug: "10k-races", kind: "type", name: "10K races", heading: "10K races in the UK", match: isDist(/^10k$/i) },
  { slug: "10-mile-races", kind: "type", name: "10-mile races", heading: "10-mile races in the UK", match: isDist(/^10 miles$/i) },
  { slug: "5k-races", kind: "type", name: "5K races", heading: "5K races in the UK", match: isDist(/^5k$/i) },
  { slug: "trail-races", kind: "type", name: "Trail races", heading: "Trail races in the UK", match: isDist(/^trail$/i) },
];
const NATIONS = ["England", "Scotland", "Wales", "Northern Ireland"];
const nationOf = (r: Race) => CITIES.find((c) => c.slug === r.town)?.nation;
const NATION_HUBS: RaceHub[] = NATIONS.map((n) => ({
  slug: `races-in-${n.toLowerCase().replace(/ /g, "-")}`, kind: "nation", name: n, heading: `Running races in ${n}`, match: (r: Race) => nationOf(r) === n,
}));
/** The county a race starts in: its nearest town's, unless the race says otherwise. A county with one town's name (Bristol) still gets a page: people search for both. */
export const countyOf = (r: Race) => r.county ?? CITIES.find((c) => c.slug === r.town)?.county;
const COUNTY_HUBS: RaceHub[] = [...new Set(RACES.map(countyOf).filter(Boolean) as string[])].sort().map((n) => ({
  slug: `races-in-${n.toLowerCase().replace(/[^a-z]+/g, "-")}`, kind: "county", name: n, heading: `Running races in ${n}`, match: (r: Race) => countyOf(r) === n,
}));
const MONTH_HUBS: RaceHub[] = [...new Set(RACES.flatMap(raceEditions).filter((r) => r.date).map((r) => r.date!.slice(0, 7)))].sort().map((ym) => {
  const label = `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
  return { slug: `${MONTHS[Number(ym.slice(5, 7)) - 1].toLowerCase()}-${ym.slice(0, 4)}`, kind: "month", name: label, heading: `UK running races in ${label}`, match: (r: Race) => r.date?.slice(0, 7) === ym };
});
/** Long weekends people search by name. Good Friday to Easter Monday. */
const HOLIDAY_HUBS: RaceHub[] = [
  { slug: "easter-2027", name: "Easter 2027", from: "2027-03-26", to: "2027-03-29" },
].map((h) => ({ slug: h.slug, kind: "holiday", name: h.name, heading: `UK running races at ${h.name}`, match: (r: Race) => !!r.date && r.date >= h.from && r.date <= h.to }));
export const RACE_HUBS: RaceHub[] = [...TYPES, ...NATION_HUBS, ...COUNTY_HUBS, ...MONTH_HUBS, ...HOLIDAY_HUBS];
/** Pages about a set of dates (a month or a long weekend) rather than a place or a distance. */
export const datedHub = (h: RaceHub) => h.kind === "month" || h.kind === "holiday";
export const getRaceHub = (slug: string) => RACE_HUBS.find((h) => h.slug === slug);
/** Month and holiday pages look at every date of a race, so a monthly 10K shows in each month it runs. The rest show its next date. */
export const hubRaces = (h: RaceHub, now = new Date()) =>
  datedHub(h)
    ? upcomingDates(now).filter(h.match)
    : upcomingRaces(now).filter(h.match);
export const hubLive = (h: RaceHub, now = new Date()) => hubRaces(h, now).length >= MIN_RACES_PER_HUB;
export const liveRaceHubs = (kind?: RaceHub["kind"], now = new Date()) => RACE_HUBS.filter((h) => (!kind || h.kind === kind) && hubLive(h, now));

/**
 * The festive race days on /boxing-day-races. Races on these dates come from RACES, so they also show on town pages,
 * the month hubs and their own countdown pages. Refresh with next year's dates around November.
 */
export const FESTIVE_DAYS = [
  { date: "2026-12-26", name: "Boxing Day", short: "Sat 26 Dec" },
  { date: "2026-12-31", name: "New Year’s Eve", short: "Thu 31 Dec" },
  { date: "2027-01-01", name: "New Year’s Day", short: "Fri 1 Jan" },
] as const;
const FESTIVE_DATES = new Set<string>(FESTIVE_DAYS.map((d) => d.date));
/** Every race on a festive day, by date then name. Kept after the day as a record; the page says so. */
export const festiveRaces = () =>
  RACES.filter((r) => r.date && FESTIVE_DATES.has(r.date)).sort((a, b) => a.date!.localeCompare(b.date!) || a.name.localeCompare(b.name));
export const festiveRacesOver = (now = new Date()) => ukToday(now) > FESTIVE_DAYS[FESTIVE_DAYS.length - 1].date;

/** The Saturday and Sunday people mean by "this weekend": today's weekend on a Saturday or Sunday, the next one otherwise. */
export function weekendDates(now = new Date(), weeksOn = 0): { sat: string; sun: string } {
  const today = day(ukToday(now));
  const toSat = today.getUTCDay() === 0 ? -1 : 6 - today.getUTCDay();
  const sat = new Date(today.getTime() + (toSat + 7 * weeksOn) * DAY);
  return { sat: iso(sat), sun: iso(new Date(sat.getTime() + DAY)) };
}

/** Every race date from one day to another, both included. Includes dates already run, so "this weekend" stays whole on a Sunday. */
export const racesBetween = (from: string, to: string) =>
  RACES.flatMap(raceEditions).filter((r) => r.date && r.date >= from && r.date <= to).sort((a, b) => a.date!.localeCompare(b.date!) || a.name.localeCompare(b.name));

/** How long after race day a finished race's page stays in Google, for people looking for results. */
export const RESULTS_DAYS = 28;
/** Races run in the last few weeks, newest first. */
export function recentRaces(now = new Date(), days = RESULTS_DAYS): Race[] {
  const today = day(ukToday(now));
  return racesBetween(iso(new Date(today.getTime() - days * DAY)), iso(new Date(today.getTime() - DAY))).reverse();
}
