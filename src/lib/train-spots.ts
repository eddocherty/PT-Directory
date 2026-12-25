/**
 * Where to train in the towns people see most often in Google: parks, routes, outdoor gyms, running tracks and 50m
 * pools. The first 20 are the town pages with the most Search Console impressions in the 28 days to 21 December 2026.
 *
 * The next 20 (25 December 2026) are ten more of those towns plus the biggest cities whose pages Google had not crawled
 * yet, so there is more on them than a list when it gets there.
 *
 * Every fact here was read on the linked page on the date in `checked`. Nothing is from memory. To add a town or a place, open a
 * page from the council, the venue or a similar source, write only what it says and link it. Leave out prices, opening
 * hours and anything else that changes week to week.
 */

/** What a place is good for. Decides its label and which quick answers the page can give. */
export type SpotKind = "park" | "route" | "hills" | "gym" | "track" | "pool";

export type TrainSpot = {
  name: string;
  /** One plain sentence, only what the source says. */
  note: string;
  /** Main use first: the first kind is the label in the list. */
  kinds: SpotKind[];
  url: string;
};

/** Share of adults doing at least 150 minutes of moderate activity a week, for the council area. England only. */
export type ActiveAdults = { pct: number; area: string };

/** `checked` is the day the pages were read (yyyy-mm-dd), FIRST_CHECKED if left out. */
export type TownSpots = { lead: string; active?: ActiveAdults; spots: TrainSpot[]; checked?: string };

const FIRST_CHECKED = "2026-12-23";
const XMAS = "2026-12-25";
export const spotsChecked = (t: TownSpots) => t.checked ?? FIRST_CHECKED;

export const SPOT_LABEL: Record<SpotKind, string> = {
  park: "Park",
  route: "Route",
  hills: "Hills",
  gym: "Outdoor gym",
  track: "Running track",
  pool: "Pool",
};

/** Public health profiles, indicator 93014 (Sport England Active Lives survey), 2024/25, adults aged 19 and over. */
export const ACTIVE_ENGLAND = 68;
export const ACTIVE_YEAR = "2024/25";
export const ACTIVE_SOURCE = "https://fingertips.phe.org.uk/search/physically%20active%20adults";

const s = (kinds: SpotKind | SpotKind[], name: string, note: string, url: string): TrainSpot => ({ name, note, url, kinds: Array.isArray(kinds) ? kinds : [kinds] });

const NOTTINGHAM_PARKS = "https://nottinghamcity.gov.uk/leisure-and-culture/parks-and-open-spaces/park-activities";
const DERBY_GYMS = "https://derby.gov.uk/news/2026/april/revamped-outdoor-gyms-unveiled-at-two-derby-parks/";
const SWANSEA_CYCLING = "https://www.visitswanseabay.com/things-to-do/outdoors/cycling/";
const BOURNEMOUTH_PROM = "https://greatruns.com/dorset-uk-southbourne-to-sandbanks-waterfront-promenade/";
const SUNDERLAND_GREEN = "https://www.mysunderland.co.uk/article/27860/Top-10-best-green-spaces-in-Sunderland";
const OXFORD_TRAILS = "https://www.oxford.gov.uk/sport-physical-activity/fit-trails";
const ABERDEEN_RUNS = "https://pressandjournal.co.uk/fp/lifestyle/health-and-wellbeing/4273892/the-5-best-aberdeen-running-routes-for-beginners-this-summer";
const NORTHAMPTON_PARKS = "https://www.westnorthants.gov.uk/major-parks";
const BATH_ROUTES = "https://reslife.bath.ac.uk/story/38292628/walking-and-running-routes-in-bath";
const EDINBURGH_RUNS = "https://findarace.com/guides/running-in-edinburgh";
const BRIGHTON_GYMS = "https://design.brighton-hove.gov.uk/news/2024/join-celebrations-citys-newest-outdoor-gyms";
const CAMBRIDGE_WALKS = "https://www.sport.cam.ac.uk/cambridgewalks";
const CARDIFF_RUNS = "https://www.visitwales.com/destinations/south-wales/cardiff/why-cardiff-welsh-city-perfect-runners";
const WOLVERHAMPTON_PARKS = "https://www.wolverhampton.gov.uk/visiting/parks";
const COVENTRY_GYMS = "https://www.coventry.gov.uk/outdoorgyms";

const BIRMINGHAM_5K = "https://www.birmingham.gov.uk/downloads/download/781/5-kilometre_walking_routes_in_parks";
const LEEDS_GYMS = "https://discoverleeds.co.uk/things-to-see-and-do/outdoors/type/outdoor-gym";
const LIVERPOOL_ROUTES = "https://liverpool.gov.uk/parks-and-greenspaces/park-runs-and-walks";
const SHEFFIELD_GYMS = "https://www.sheffield.gov.uk/home/parks-sport-recreation/fitness-parks";
const GLASGOW_RUNS = "https://greatrun.org/training/7-best-places-to-run-in-glasgow";
const NEWCASTLE_RUNS = "https://experience.ncl.ac.uk/my-top-newcastle-running-routes";
const BELFAST_WALKS = "https://www.belfastcity.gov.uk/walking";
const BRADFORD_GYMS = "https://bradforddistrictparks.org/facility/fitness-equipment";
const MANCHESTER_TRACKS = "https://manchesterwire.co.uk/guide/the-best-outdoor-running-tracks-around-manchester/";
const PORTSMOUTH_RUNS = "https://greatrun.org/training/top-portsmouth-running-routes";
const HULL_GYMS = "https://parks.hull.gov.uk/outdoor-gyms";
const CHESTER_RUNS = "https://chester.com/guest-blog/the-best-10-running-spots-in-chester/";
const MK_RUNS = "https://theparkstrust.com/activities/running";
const YORK_RUNS = "https://visityork.org/summer/iconic-running-routes";
const LINCOLN_SPACES = "https://thelincolnite.co.uk/2020/05/16-green-spaces-you-can-enjoy-in-lincoln/";

export const TRAIN_SPOTS: Record<string, TownSpots> = {
  derby: {
    lead: "Two of Derby’s outdoor gyms were refitted in 2026, and Darley Park has a proper climb up from the river.",
    active: { pct: 62.2, area: "Derby" },
    spots: [
      s("park", "Markeaton Park", "207 acres, with tennis courts and a parkrun every Saturday.", "https://en.wikipedia.org/wiki/Markeaton_Park"),
      s(["hills", "park"], "Darley Park", "80 acres on the River Derwent, with a steep bank that rises about 30 metres from the water.", "https://en.wikipedia.org/wiki/Darley_Park,_Derby"),
      s("gym", "Alvaston Park", "Cardio, resistance and calisthenics kit for a range of ages and abilities.", DERBY_GYMS),
      s("gym", "Vicarage Road Recreation Ground, Mickleover", "Each machine has a QR code that opens a video of how to use it.", DERBY_GYMS),
      s(["pool", "track"], "Moorways Sports Village", "A 10-lane 50m pool, plus an athletics track you can hire.", "https://everyoneactive.com/centre/moorways-sports-village-and-water-park"),
    ],
  },
  nottingham: {
    lead: "The council lists around 30 outdoor gyms across Nottingham, so there is probably one near you.",
    active: { pct: 65.4, area: "Nottingham" },
    spots: [
      s("park", "Wollaton Park", "About 500 acres with a 25-acre lake. It has hosted the English National Cross Country Championships.", "https://en.wikipedia.org/wiki/Wollaton_Park"),
      s(["gym", "park"], "Forest Recreation Ground", "Outdoor gym kit, and a parkrun every Saturday.", NOTTINGHAM_PARKS),
      s("gym", "Victoria Embankment", "Outdoor gym kit, at NG2 2JY.", NOTTINGHAM_PARKS),
      s("park", "Colwick Country Park", "Nottingham’s other Saturday parkrun starts here.", NOTTINGHAM_PARKS),
      s(["track", "pool"], "Harvey Hadden Sports Village", "An 8-lane track, a 50m pool and a 1.5km closed-road cycling circuit.", "https://www.nottinghamcity.gov.uk/harveyhadden"),
    ],
  },
  swansea: {
    lead: "Swansea has miles of traffic-free path by the sea and the river, and a 50m pool you can use without a membership.",
    spots: [
      s("route", "Swansea Prom", "Five miles of traffic-free promenade along the bay.", SWANSEA_CYCLING),
      s("route", "The Tawe Tour", "Just over six miles, gentle and traffic-free.", SWANSEA_CYCLING),
      s("park", "Clyne Valley Country Park", "700 acres with a cycle path running through.", "https://www.visitswanseabay.com/things-to-do/outdoors/parks-and-gardens/"),
      s("route", "Off-Road Gower Cycle Network", "27km of bridleways for mountain bikes.", SWANSEA_CYCLING),
      s(["pool", "track"], "Swansea Bay Sports Park", "Home of the 50m Wales National Pool and an outdoor athletics track. Non-members can pay as they go.", "https://www.swanseabaysportspark.wales/"),
    ],
  },
  bournemouth: {
    lead: "The seafront does most of the work here: flat miles along the promenade, steep paths up the cliff and a gym on the beach.",
    active: { pct: 68.2, area: "Bournemouth, Christchurch and Poole" },
    spots: [
      s("route", "Seafront promenade", "Up to 7.1 miles one way from Southbourne to Sandbanks, and fairly flat.", BOURNEMOUTH_PROM),
      s("hills", "Overcliff zig-zags", "Ramps and steps between the promenade and the clifftop paths.", BOURNEMOUTH_PROM),
      s("gym", "Toft Fitness Park", "On the beach at Toft Steps, between the two piers, with pull-up bars, a dip bench and a rope climber.", "https://bcpcouncil.gov.uk/news-hub/news-articles/homegrown-stars-of-sport-open-beach-fitness-gym"),
      s("track", "Kings Park Athletics Centre", "All-weather track, throws area and a cross country course. Open for pre-booked sessions.", "https://bcpcouncil.gov.uk/Leisure-culture-and-local-heritage/Sports-and-activities/Kings-Park-Athletics-Centre.aspx"),
    ],
  },
  plymouth: {
    lead: "Central Park and the Life Centre cover most kinds of training, and two easy trails run out by the Plym.",
    active: { pct: 71.5, area: "Plymouth" },
    spots: [
      s("park", "Central Park", "Plymouth’s largest park, with wide tarmac paths linking every part of it and four tennis courts.", "https://www.plymouth.gov.uk/findpark/centralpark0"),
      s("route", "Saltram riverside trail", "Two miles, mostly flat tarmac with one steep hill.", "https://www.nationaltrust.org.uk/visit/devon/saltram/saltram-riverside-cycle-trail"),
      s("route", "Plym Valley Trail", "A gentle route towards Dartmoor on an old railway line and canal path.", "https://www.visitplymouth.co.uk/things-to-do/plym-valley-trail-p461573"),
      s("pool", "Plymouth Life Centre", "A 50m pool, a diving pool, a climbing wall and a 12-court sports hall.", "https://www.plymouth.gov.uk/sportandleisure/oursportsandleisurefacilities/plymouthlifecentre"),
    ],
  },
  sunderland: {
    lead: "Sunderland has a coast path, a 50m pool and an athletics track that was relaid at the end of 2024.",
    active: { pct: 59.3, area: "Sunderland" },
    spots: [
      s("route", "Roker and Seaburn seafront", "Promenade and clifftop stretches of the England Coast Path.", SUNDERLAND_GREEN),
      s("park", "Herrington Country Park", "Next to Penshaw Monument, with a parkrun every Saturday.", "https://en.wikipedia.org/wiki/Herrington_Country_Park"),
      s("park", "Elemore Country Park", "A trim trail and more than two miles of bridleways.", SUNDERLAND_GREEN),
      s("park", "Hetton Lyons Country Park", "Over 100 acres, with paths towards Seaton and the Seaham coast.", SUNDERLAND_GREEN),
      s("track", "Silksworth athletics track", "Refurbished at the end of 2024 with a new running surface.", "https://www.sunderland.gov.uk/article/34611/First-event-on-refurbished-Silksworth-Athletic-Track"),
      s("pool", "Sunderland Aquatic Centre", "A 50m pool beside the Stadium of Light.", "https://en.wikipedia.org/wiki/Sunderland_Aquatic_Centre"),
    ],
  },
  southampton: {
    lead: "The Common gives Southampton 365 acres of green space, and the Outdoor Sports Centre has a floodlit track.",
    active: { pct: 68.7, area: "Southampton" },
    spots: [
      s("park", "Southampton Common", "365 acres of woodland, grassland and lakes.", "https://www.southampton.gov.uk/people-places/parks-open-spaces/parks/southampton-common"),
      s("park", "Riverside Park", "32 hectares along the River Itchen, with six football pitches and a tennis court.", "https://en.wikipedia.org/wiki/Riverside_Park,_Southampton"),
      s("track", "Outdoor Sports Centre", "An eight-lane floodlit athletics track, a bike park and tennis courts.", "https://bhliveactive.org.uk/outdoor-sports-centre"),
      s("pool", "The Quays", "A 25m pool, a separate diving pool and a gym.", "https://bhliveactive.org.uk/the-quays"),
    ],
  },
  oxford: {
    lead: "Oxford has seven free fit trails, which string exercise stations along a walk or jog.",
    active: { pct: 77.0, area: "Oxford" },
    spots: [
      s("park", "Port Meadow", "137 hectares of open meadow, 25 minutes’ walk from the city centre.", "https://www.oxford.gov.uk/directory-record/246/port-meadow"),
      s("park", "Shotover Country Park", "117 hectares, mostly woodland, with views over south Oxfordshire from the top.", "https://www.oxford.gov.uk/directory-record/239/shotover-country-park-including-brasenose-woods"),
      s("gym", "South Park and Headington Hill Park", "A fit trail that is open at any time. Most stations have a QR code for a video guide.", OXFORD_TRAILS),
      s("gym", "Cowley Marsh Recreation Ground", "Another of the free fit trails, with more at Rose Hill, Blackbird Leys, Barton and Sunnymead.", OXFORD_TRAILS),
      s("track", "Horspath Athletics and Sports Ground", "The athletics track is run by Oxford City Athletics Club.", "https://www.oxford.gov.uk/leisure-sports-facilities/horspath-athletics-sports-ground"),
    ],
  },
  aberdeen: {
    lead: "Flat miles by the beach, an old railway line out along Deeside, and an indoor running straight for when the weather turns.",
    spots: [
      s("route", "Beach Esplanade", "A long, flat walkway between Footdee and Donmouth.", ABERDEEN_RUNS),
      s("route", "Deeside Way", "About 10 miles along the old railway from Duthie Park to Drumoak.", ABERDEEN_RUNS),
      s("park", "Duthie Park", "Largely flat, with loops around the park paths.", ABERDEEN_RUNS),
      s("route", "Kincorth Hill", "One mile from start to end, with views over the city.", ABERDEEN_RUNS),
      s("park", "Hazlehead Park", "180 hectares, the biggest open space on this list.", "https://en.wikipedia.org/wiki/Green_spaces_and_walkways_in_Aberdeen"),
      s("track", "Aberdeen Sports Village", "A 400m outdoor track and a 135m indoor running straight.", "https://en.wikipedia.org/wiki/Aberdeen_Sports_Village"),
      s("pool", "Aberdeen Sports Village pool", "A 10-lane 50m pool.", "https://visitabdn.com/businesses/aberdeen-sports-village"),
    ],
  },
  norwich: {
    lead: "Marriott’s Way starts in Norwich and runs about 26 miles to Aylsham, so you won’t run out of path.",
    active: { pct: 74.5, area: "Norwich" },
    spots: [
      s("park", "Eaton Park", "80 acres, with tennis and padel courts and a café in the middle.", "https://en.wikipedia.org/wiki/Eaton_Park"),
      s("park", "Mousehold Heath", "Open heath with self-guided trails.", "https://www.norwich.gov.uk/parks-and-green-spaces/mousehold-heath"),
      s("route", "Marriott’s Way", "About 26 miles to Aylsham on two old railway lines, for walking, running and cycling.", "https://norfolk.gov.uk/marriottsway"),
      s(["track", "pool"], "UEA Sportspark", "A 400m track open to individuals, and a 50m pool.", "https://www.sportspark.co.uk/"),
    ],
  },
  london: {
    lead: "London is too big for one list, so these are a few well-known places to start. Pick your area below for trainers close to home.",
    active: { pct: 67.7, area: "London" },
    spots: [
      s("park", "Hyde Park", "About 350 acres, and roughly three miles around the edge.", "https://www.royalparks.org.uk/visit/parks/hyde-park/faqs"),
      s("route", "Tamsin Trail, Richmond Park", "An 11.6km loop around the edge of the park.", "https://findarace.com/guides/running-in-london"),
      s("hills", "Primrose Hill", "Good for hill repeats.", "https://findarace.com/guides/running-in-london"),
      s(["track", "gym"], "Millennium Arena, Battersea Park", "An athletics venue with an indoor and an outdoor gym.", "https://wandsworth.gov.uk/news/2024-news/news-august-2024/is-the-next-olympian-in-wandsworth-where-to-find-sport-and-leisure-facilities-across-the-borough"),
      s("track", "Tooting Bec athletics track", "Eight lanes, resurfaced in 2022, with floodlights.", "https://wandsworth.gov.uk/news/2024-news/news-august-2024/is-the-next-olympian-in-wandsworth-where-to-find-sport-and-leisure-facilities-across-the-borough"),
      s("pool", "London Aquatics Centre", "The 2012 Olympic venue has two 50m pools and is open to the public.", "https://en.wikipedia.org/wiki/London_Aquatics_Centre"),
    ],
  },
  northampton: {
    lead: "Northampton’s big parks cover hundreds of acres, and the Brampton Valley Way adds a 14-mile walking and cycling route.",
    active: { pct: 66.5, area: "West Northamptonshire" },
    spots: [
      s("park", "The Racecourse", "More than 118 acres, with sports pitches and tennis courts.", "https://www.westnorthants.gov.uk/major-parks/racecourse"),
      s(["gym", "park"], "Abington Park", "A fitness trail with eight machines, including cross trainers and air walkers.", "https://www.westnorthants.gov.uk/major-parks/abington-park"),
      s("park", "Delapre Park", "About 500 acres of parkland off London Road.", "https://www.westnorthants.gov.uk/major-parks/delapre-park"),
      s("park", "Bradlaugh Fields", "60 hectares of open space.", NORTHAMPTON_PARKS),
      s("route", "Brampton Valley Way", "A 14-mile walking and cycling route.", NORTHAMPTON_PARKS),
    ],
  },
  bath: {
    lead: "Take your pick in Bath: a steep six-mile circuit above the city, or a run through an old railway tunnel more than a mile long.",
    active: { pct: 78.1, area: "Bath and North East Somerset" },
    spots: [
      s("route", "Two Tunnels Greenway", "About four miles on an old railway line, including the Combe Down Tunnel, which is over a mile long.", "https://www.visitbath.co.uk/things-to-do/two-tunnels-greenway-p1523353"),
      s("hills", "Bath Skyline", "A six-mile circular walk through meadows and woodland, steep and uneven in places.", "https://nationaltrust.org.uk/bath-skyline"),
      s("route", "Kennet and Avon Canal towpath", "A 3km loop from the city centre, or 12km out to Bradford on Avon.", BATH_ROUTES),
      s("park", "Royal Victoria Park", "57 acres, with tennis courts.", "https://en.wikipedia.org/wiki/Royal_Victoria_Park,_Bath"),
      s(["track", "pool"], "Sports Training Village, University of Bath", "A floodlit 400m track relaid in 2026, an indoor sprint track and a 50m pool, all open to the public.", "https://teambath.com/facilities"),
    ],
  },
  edinburgh: {
    lead: "Edinburgh has a 251-metre hill about a mile from the castle, and mostly flat, lit paths across the Meadows for evening runs.",
    spots: [
      s("hills", "Arthur’s Seat", "251 metres high, in Holyrood Park, about a mile east of the castle.", "https://en.wikipedia.org/wiki/Arthur%27s_Seat"),
      s(["hills", "route"], "Queen’s Drive, Holyrood Park", "A hilly, paved loop of about 3.3 miles.", EDINBURGH_RUNS),
      s("park", "The Meadows", "About 2.5 miles of mostly flat paths, lit in the evening.", EDINBURGH_RUNS),
      s("route", "Water of Leith Walkway", "13 miles from Balerno to the sea at Leith.", "https://edinburgh.org/blog/discover-the-water-of-leith-walkway/"),
      s("track", "Meadowbank Sports Centre", "Indoor and outdoor athletics tracks, a gym and squash courts.", "https://www.edinburghleisure.co.uk/venues/meadowbank-sports-centre/"),
      s("pool", "Royal Commonwealth Pool", "A 50m pool with a gym and fitness classes.", "https://www.edinburghleisure.co.uk/venues/royal-commonwealth-pool/"),
    ],
  },
  brighton: {
    lead: "Brighton opened new outdoor gyms in 2024, and has a heated 50m pool in the open air.",
    active: { pct: 75.5, area: "Brighton and Hove" },
    spots: [
      s("route", "Undercliff Walk", "Just over 5km from Brighton Marina to Saltdean, below the cliffs.", "https://www.brighton-hove.gov.uk/libraries-leisure-and-arts/seafront/undercliff-walk"),
      s(["gym", "park"], "Preston Park", "One of the city’s newest outdoor gyms.", BRIGHTON_GYMS),
      s(["gym", "park"], "Victoria Recreation Ground", "Another of the new outdoor gyms.", BRIGHTON_GYMS),
      s("pool", "Sea Lanes", "A heated 50m outdoor pool.", "https://visitbrighton.com/things-to-do/sports-and-leisure/swimming"),
      s("track", "Withdean Sports Complex", "A running track, a gym, and tennis and squash courts.", "https://www.freedom-leisure.co.uk/centres/withdean-sports-complex/"),
    ],
  },
  exeter: {
    lead: "About four in five adults in Exeter are active, well above the English average, and a mainly flat trail runs from the city to the coast.",
    active: { pct: 79.7, area: "Exeter" },
    spots: [
      s("route", "Exe Estuary Trail", "26 miles around the estuary between Exmouth, Exeter and Dawlish, mainly flat and mostly off-road.", "https://www.visitexeter.com/things-to-do/the-exe-estuary-trail-p1186803"),
      s("route", "Exeter Green Circle", "A 12-mile loop you can walk in either direction.", "https://devonwildlifetrust.org/node/2348"),
      s("park", "Riverside Valley Park", "40 hectares, with short circuits by the river and the canal.", "https://devonwildlifetrust.org/node/2348"),
      s("track", "Exeter Arena", "An outdoor athletics track with field event areas.", "https://www.visitexeter.com/things-to-do/exeter-arena-p3000303"),
    ],
  },
  cambridge: {
    lead: "Cambridge is flat, so most routes suit beginners. Head to Wandlebury when you want some hills.",
    active: { pct: 73.5, area: "Cambridge" },
    spots: [
      s("route", "Jesus Green and Midsummer Common", "A 2.6km loop close to the centre.", CAMBRIDGE_WALKS),
      s("route", "Grantchester Meadows", "A 5.5km walk or run beside the meadows.", CAMBRIDGE_WALKS),
      s("hills", "Wandlebury Country Park", "8km of paths in rolling country, including a three-quarter-mile loop round an Iron Age hillfort.", "https://greatruns.com/cambridge-uk-wandlebury-country-park-and-the-gog-magog-hills/"),
      s("gym", "Coldham’s Common", "One of nine outdoor fitness points, with others at Cherry Hinton Hall, Romsey and Trumpington.", "https://www.cambridge.gov.uk/redirect/outdoor%20gym%20equipment"),
      s("track", "University athletics track, Wilberforce Road", "Eight floodlit lanes. Non-members can book and pay as they go.", "https://www.sport.cam.ac.uk/facilities/athletics-track"),
      s("pool", "Jesus Green Lido", "An outdoor pool about 90 metres long.", "https://cambridge.gov.uk/jesus-green-lido"),
    ],
  },
  cardiff: {
    lead: "The 10km loop of the Bay is ready made if you’re training for a first 10K, and Bute Park has eight fitness stations.",
    spots: [
      s("route", "Cardiff Bay Trail", "A 10km circular route around the Bay and across to Penarth.", "https://www.outdoorcardiff.com/?p=5469"),
      s(["gym", "park"], "Bute Park", "130 acres, with eight fitness stations on the path around Blackweir playing fields.", "https://bute-park.com/trails"),
      s("park", "Roath Park", "A three-mile loop around the lake and parkland.", CARDIFF_RUNS),
      s("route", "Lisvane and Llanishen Reservoirs", "A 1.5-mile waterside loop that runners often do twice or more.", CARDIFF_RUNS),
      s("track", "Cardiff International Sports Campus", "A full-size outdoor athletics track in Leckwith that the public can book.", "https://www.cavc.ac.uk/en/facilities/sites/cardiff-international-sports-campus"),
      s("pool", "Cardiff International Pool", "A 50m main pool and a separate leisure pool.", "https://www.swimming.org/poolfinder/pools/6548/cardiff/international-pool/"),
    ],
  },
  wolverhampton: {
    lead: "Smestow Valley gives Wolverhampton a level, green route along an old railway line.",
    active: { pct: 57.0, area: "Wolverhampton" },
    spots: [
      s("route", "Smestow Valley", "A nature reserve of about 50 hectares, with a flat path along the old railway.", "https://wolverhampton.gov.uk/visiting/parks-green-spaces-and-nature-reserves/nature-reserves"),
      s("park", "West Park", "17 hectares with a lake and tennis courts.", WOLVERHAMPTON_PARKS),
      s("park", "East Park", "About 18 hectares, with tennis courts and football pitches.", WOLVERHAMPTON_PARKS),
      s(["gym", "park"], "Phoenix Park", "Outdoor fitness equipment, ball courts and a network of paths.", WOLVERHAMPTON_PARKS),
      s("track", "WV Active Aldersley", "An athletics track, a gym, tennis courts and outdoor pitches.", "https://meetbirmingham.com/attending/things-to-do/wv-active-aldersley-p1412351"),
    ],
  },
  coventry: {
    lead: "War Memorial Park has measured routes marked out for you, so you can time yourself from the first week.",
    active: { pct: 61.3, area: "Coventry" },
    spots: [
      s(["route", "park"], "War Memorial Park", "A 1.6-mile circular footpath, and a 2,800m trail with distance markers.", "https://coventry.gov.uk/directory-record/57137/war-memorial-park"),
      s("gym", "War Memorial Park fitness trail", "Nine stations, including chin-up bars, parallel bars and hurdles.", "https://www.coventry.gov.uk/outdoorfitnesstrail"),
      s("gym", "Gosford Park", "One of eight Coventry parks and open spaces with an outdoor gym.", COVENTRY_GYMS),
      s("gym", "Longford Park", "Another of the eight. The rest include Caludon Castle Park and Spon End.", COVENTRY_GYMS),
      s("pool", "Alan Higgs Centre", "A 50m pool, a gym and group exercise studios.", "https://cvlife.co.uk/alan-higgs-centre"),
    ],
  },
  birmingham: {
    lead: "Seven Birmingham parks have a 5k route set out by the council, so you can start with a walk and build up to a run.",
    checked: XMAS,
    active: { pct: 63.3, area: "Birmingham" },
    spots: [
      s("park", "Cannon Hill Park", "An easy, fairly even path, a council 5k route and a parkrun every Saturday.", "https://theculturetrip.com/europe/united-kingdom/england/articles/the-best-running-routes-in-birmingham-england"),
      s(["route", "park"], "Sutton Park", "One of the seven parks with a 5k walking and jogging route set out.", BIRMINGHAM_5K),
      s("route", "Edgbaston Reservoir", "A quick, easy 2.8km lap of the water.", "https://theculturetrip.com/europe/united-kingdom/england/articles/the-best-running-routes-in-birmingham-england"),
      s("hills", "Lickey Hills", "Steep paths through the trees, with Beacon Hill halfway round.", "https://theculturetrip.com/europe/united-kingdom/england/articles/the-best-running-routes-in-birmingham-england"),
      s("route", "Handsworth Park", "A one-mile Daily Mile track. Summerfield, Calthorpe and Pype Hayes parks have one too.", "https://www.birmingham.gov.uk/info/50356/creating_an_active_birmingham/2992/stay_active"),
    ],
  },
  leeds: {
    lead: "Roundhay Park gives you lake laps and hills in one place, and there are free outdoor gyms from Lovell Park to Morley.",
    checked: XMAS,
    active: { pct: 70.4, area: "Leeds" },
    spots: [
      s(["park", "hills"], "Roundhay Park", "Over 700 acres of rolling parkland.", "https://www.leeds.gov.uk/roundhaypark"),
      s("route", "Waterloo Lake", "A 1.6-mile loop on paths beside the water, inside Roundhay Park.", "https://greatruns.com/leeds-roundhay-park/"),
      s("gym", "Lovell Park", "A free outdoor gym, rated one of the best in the city by Discover Leeds.", LEEDS_GYMS),
      s("gym", "Hembrigg Park, Morley", "A local park with an outdoor gym.", LEEDS_GYMS),
      s(["pool", "track"], "John Charles Centre for Sport", "A 50m pool, a full outdoor athletics track and a 50m indoor sprint straight.", "https://active.leeds.gov.uk/our-centres/john-charles-centre-for-sport"),
    ],
  },
  bristol: {
    lead: "Bristol has a long, tarmac railway path, big country estates and a 50m pool.",
    checked: XMAS,
    active: { pct: 76.3, area: "Bristol" },
    spots: [
      s("route", "Bristol and Bath Railway Path", "About 15 miles of tarmac on an old railway line, starting at Lawrence Hill.", "https://en.wikipedia.org/wiki/Bristol_and_Bath_Railway_Path"),
      s("park", "Ashton Court Estate", "850 acres of woodland and grassland.", "https://www.bristol.gov.uk/residents/museums-parks-sports-and-culture/parks-and-open-spaces/parks-and-estates"),
      s(["route", "park"], "Eastville Park", "A measured running route, and a parkrun every Saturday.", "https://www.bristol.gov.uk/residents/museums-parks-sports-and-culture/sports-and-fitness/running-in-bristol"),
      s("route", "River Avon path", "About a mile of paved harbourside, then dirt path north towards Ham Green. It can get muddy.", "https://greatruns.com/bristol-england-river-avon/"),
      s("pool", "Hengrove Park Leisure Centre", "A 50m pool, a 20m learner pool and a gym.", "https://leisurecentre.com/hengrove-park-leisure-centre"),
    ],
  },
  liverpool: {
    lead: "The council has set out 3k and 5k routes in parks all over Liverpool, which makes a first goal easy to pick.",
    checked: XMAS,
    active: { pct: 65.9, area: "Liverpool" },
    spots: [
      s(["route", "park"], "Sefton Park", "A 3k route round a 235-acre park with a lake.", LIVERPOOL_ROUTES),
      s(["route", "park"], "Croxteth Park", "A 5k route in a 500-acre country park.", LIVERPOOL_ROUTES),
      s(["route", "park"], "Walton Park", "A 3k route and a fitness trail.", LIVERPOOL_ROUTES),
      s("route", "Otterspool Promenade", "Wide riverside paths, with a narrower one carrying on to the Albert Dock.", "https://liverpool.gov.uk/parks-and-greenspaces/explore-our-parks/otterspool-park/"),
      s("track", "Wavertree Athletics Centre", "An 8-lane 400m track outdoors and a 60m track indoors.", "https://lifestyles.liverpool.gov.uk/centres/wavertree-athletics-centre"),
      s("pool", "Liverpool Aquatics Centre", "A 50m pool, a 20m pool and a gym with free weights.", "https://lifestyles.liverpool.gov.uk/centres/liverpool-aquatics-centre/"),
    ],
  },
  sheffield: {
    lead: "The council lists 15 free outdoor gyms, and Ponds Forge has a 50m pool.",
    checked: XMAS,
    active: { pct: 69.8, area: "Sheffield" },
    spots: [
      s(["gym", "park"], "Endcliffe Park", "A free outdoor gym on Ecclesall Road.", SHEFFIELD_GYMS),
      s(["gym", "park"], "Millhouses Park", "Another of the 15 parks and open spaces with free gym kit.", SHEFFIELD_GYMS),
      s("gym", "Ponderosa", "Outdoor gym kit. Richmond Park and Chapeltown Park have it too.", SHEFFIELD_GYMS),
      s("pool", "Ponds Forge", "A 50m competition pool that splits into two, plus a 140-station gym.", "https://everyoneactive.com/centre/ponds-forge-international-sports-centre"),
      s("track", "City Athletics Stadium", "An 8-lane track on Woodbourn Road. Sessions are coach-led, so check before you go.", "https://www.shu.ac.uk/Sport/Sports-Facilities/Athletics-stadium"),
    ],
  },
  glasgow: {
    lead: "Glasgow has riverside paths, flat canal towpath and hilly parks, plus a 400m track at Scotstoun and a 50m pool at Tollcross.",
    checked: XMAS,
    spots: [
      s(["route", "park"], "Glasgow Green", "An easy circuit of just over two miles beside the Clyde.", GLASGOW_RUNS),
      s("park", "Kelvingrove Park", "85 acres by the River Kelvin, with tennis courts and an orienteering course.", "https://www.glasgow.gov.uk/article/4182/Kelvingrove-Park"),
      s("route", "Kelvin Walkway", "About 10 miles from Milngavie to Partick on paths, pavements and cycle tracks.", "https://www.visorando.com/en/walk-kelvin-walkway-milngavie-to-partick/"),
      s("park", "Victoria Park", "Mostly flat, with a tarmac loop round the edge for laps.", GLASGOW_RUNS),
      s("track", "Glasgow Club Scotstoun", "A 400m outdoor track, a 100m indoor track, a 25m pool and a gym.", "https://glasgowlife.org.uk/sport/venues/glasgow-club-scotstoun"),
      s("pool", "Tollcross International Swimming Centre", "A 50m pool, a 25m pool and a gym.", "https://www.glasgowlife.org.uk/sport/venues/tollcross-international-swimming-centre"),
    ],
  },
  newcastle: {
    lead: "Newcastle’s Town Moor is flat and open, and Jesmond Dene is there when you want hills.",
    checked: XMAS,
    active: { pct: 69.4, area: "Newcastle upon Tyne" },
    spots: [
      s("route", "Town Moor loop", "A very flat 4.7km lap of the Moor and Exhibition Park.", NEWCASTLE_RUNS),
      s(["gym", "park"], "Exhibition Park", "Outdoor gym kit, five free tennis courts and a parkrun every Saturday.", "https://new.newcastle.gov.uk/parks-and-allotments/directory-parks-newcastle/exhibition-park"),
      s("route", "Quayside", "A flat 10km out and back along the river from the Ouseburn.", NEWCASTLE_RUNS),
      s("hills", "Jesmond Dene", "Shaded paths and a few tough hills, on an 8.2km route from the Moor.", NEWCASTLE_RUNS),
    ],
  },
  belfast: {
    lead: "Belfast City Council publishes the length of its park walks, from under a mile in Woodvale Park to 11 miles on the Lagan towpath.",
    checked: XMAS,
    spots: [
      s("route", "Lagan Towpath", "11 miles through Lagan Valley Regional Park.", BELFAST_WALKS),
      s(["park", "route"], "Ormeau Park", "A 1.3-mile route, courts and pitches, and a parkrun every Saturday.", "https://www.belfastcity.gov.uk/things-to-do/parks-and-open-spaces/a-z-parks/ormeau-park"),
      s("route", "Comber Greenway", "Seven miles, the longest of the city’s greenways.", BELFAST_WALKS),
      s("hills", "Cave Hill Country Park", "A 4.5-mile route up in the Belfast Hills.", BELFAST_WALKS),
      s("gym", "Blythefield Park", "Five outdoor stations for cardio, strength and toning.", "https://www.publichealth.hscni.net/news/feel-good-fresh-air-new-outdoor-gym"),
      s("track", "Mary Peters Track", "Open to the public if you book before you go.", "https://www.belfastcity.gov.uk/things-to-do/outdoor-leisure-activities/sports-pitches-and-facilities/mary-peters-athletics-track"),
    ],
  },
  bradford: {
    lead: "More than 20 parks across the Bradford district have fitness equipment, so there is likely to be some near you.",
    checked: XMAS,
    active: { pct: 62.1, area: "Bradford" },
    spots: [
      s("park", "Lister Park", "55 acres with tennis and basketball courts, and Bradford parkrun every Saturday.", "https://en.wikipedia.org/wiki/Lister_Park"),
      s(["hills", "gym"], "Peel Park", "About 56 acres with some steep paths and steps, plus fitness equipment.", "https://en.wikipedia.org/wiki/Peel_Park,_Bradford"),
      s("gym", "Wibsey Park", "One of the parks with fitness equipment.", BRADFORD_GYMS),
      s("gym", "Eccleshill Park", "Fitness equipment here, and at Idle Recreation Ground.", BRADFORD_GYMS),
    ],
  },
  wakefield: {
    lead: "Thornes Park has a two-mile loop with exercise stations, and the city’s athletics stadium has tracks indoors and out.",
    checked: XMAS,
    active: { pct: 65.7, area: "Wakefield" },
    spots: [
      s(["route", "gym"], "Thornes Park", "A 2-mile circular path round 60 hectares, with exercise stations on the way.", "https://www.wakefield.gov.uk/parks-countryside-and-outdoor-spaces/parks/thornes-park"),
      s("track", "Thornes Park Stadium", "A 10-lane outdoor track and a 60m indoor one, with public sessions.", "https://www.wakefield.gov.uk/sport-and-leisure/leisure-centres-and-facilities/thornes-park-stadium"),
      s("route", "Newmillerdam Country Park", "A 1.5-mile surfaced path round the lake, plus marked woodland trails.", "https://www.wakefield.gov.uk/parks-countryside-and-outdoor-spaces/parks/newmillerdam-country-park"),
      s("park", "Pugneys Country Park", "About 250 acres with two lakes, run by the council as a countryside site.", "https://en.wikipedia.org/wiki/Pugneys_Country_Park"),
    ],
  },
  manchester: {
    lead: "You can run 5k through Heaton Park, eight traffic-free miles along the Fallowfield Loop, or laps on a proper track.",
    checked: XMAS,
    active: { pct: 69, area: "Manchester" },
    spots: [
      s(["route", "park"], "Heaton Park", "A mapped 5k run, one and three-mile walks, and a parkrun every Saturday.", "https://www.manchester.gov.uk/info/500307/what_to_see_and_do/6924/walks_and_runs"),
      s("route", "Fallowfield Loop", "Eight miles off the road, from Chorlton to Fairfield.", "https://en.wikipedia.org/wiki/Fallowfield_Loop"),
      s("track", "Regional Athletics Arena", "An 8-lane 400m track at the Etihad Campus.", MANCHESTER_TRACKS),
      s(["track", "park"], "Wythenshawe Park", "A 400m synthetic track inside 290 acres of parkland.", MANCHESTER_TRACKS),
      s("pool", "Manchester Aquatics Centre", "A 50m pool, a 25m pool and four gyms, one of them women-only.", "https://www.better.org.uk/leisure-centre/manchester/manchester-aquatics-centre"),
    ],
  },
  portsmouth: {
    lead: "Portsea Island is very flat, so the seafront is an easy place to start.",
    checked: XMAS,
    active: { pct: 66.8, area: "Portsmouth" },
    spots: [
      s("route", "Southsea seafront", "About 6k from Clarence Pier along the front.", PORTSMOUTH_RUNS),
      s("route", "Hilsea Lines", "Footpaths round 80 hectares of moat and two miles of old ramparts.", "https://www.portsmouth.gov.uk/services/leisure/parks/hilsea-lines/"),
      s("route", "Farlington Marshes", "A 4 to 5k loop on trails round the edge of the reserve. Expect mud.", PORTSMOUTH_RUNS),
      s("route", "Lakeside North Harbour", "One lap is just over a mile.", PORTSMOUTH_RUNS),
      s(["pool", "track"], "Mountbatten Leisure Centre", "An 8-lane 50m pool, an outdoor athletics track, a velodrome and a gym.", "https://www.portsmouth.gov.uk/services/leisure/sports-and-activities/sports-and-leisure-centres/mountbatten-leisure-centre"),
    ],
  },
  leicester: {
    lead: "Leicester has more than 30 free outdoor gyms, and Victoria Park is the easy choice for a first run.",
    checked: XMAS,
    active: { pct: 59.4, area: "Leicester" },
    spots: [
      s("park", "Victoria Park", "69 acres with tree-lined paths and routes for walking or jogging.", "https://leicester.gov.uk/leisure-and-culture/parks-and-open-spaces/our-parks/victoria-park"),
      s("route", "Victoria Park parkrun", "Three laps of the park every Saturday.", "https://www.leicester.gov.uk/leisure-and-culture/sport-and-leisure/other-sports/sport-on-parks/fitness-on-parks/"),
      s("gym", "Leicester City Council outdoor gyms", "Over 30 across the city, free to use. The council’s page has the full list.", "https://leicester.gov.uk/leisure-and-culture/sport-and-leisure/outdoor-gyms"),
      s("track", "Saffron Lane Athletics Stadium", "Open athletics sessions through the week, plus club nights.", "https://leicester.gov.uk/leisure-and-culture/sport-and-leisure/sports-and-leisure-centres/saffron-lane-athletics-stadium"),
    ],
  },
  hull: {
    lead: "Hull’s bigger parks have free outdoor gyms, and the city’s athletics track is open to everyone.",
    checked: XMAS,
    active: { pct: 60, area: "Kingston upon Hull" },
    spots: [
      s(["park", "gym"], "East Park", "About 130 acres, with a free outdoor gym and a carriage road that suits running.", "https://parks.hull.gov.uk/east-park"),
      s("gym", "Pickering Park", "One of the council’s free outdoor gyms.", HULL_GYMS),
      s("gym", "Pearson Park", "Another free gym. There is one in West Park too.", HULL_GYMS),
      s("track", "Costello Stadium", "An 8-lane, 400m all-weather track. No booking needed, just check in at reception.", "https://www.liveithull.co.uk/leisure-centres/costello-stadium/2"),
    ],
  },
  reading: {
    lead: "Palmer Park has most of what you need in one place: a new athletics track, a free outdoor gym and 50 acres to warm up in.",
    checked: XMAS,
    active: { pct: 70.4, area: "Reading" },
    spots: [
      s(["gym", "park"], "Palmer Park", "A free seven-station outdoor gym next to the bowls club.", "https://media.reading.gov.uk/news/get-moving-with-the-new-outdoor-gym-at-palmer-park"),
      s("track", "Palmer Park Stadium", "A new athletics track, finished in 2025, with built-in timing gates.", "https://www.reading.gov.uk/news/new-athletics-track-opens-at-palmer-park"),
      s("gym", "Coley Recreation Ground", "An outdoor gym with a training rig, bikes, a cross trainer and an accessible hand bike.", "https://media.reading.gov.uk/news/new-outdoor-gym-in-coley-ready-for-work-out"),
      s("route", "Thames Path to Tilehurst", "3.3 miles from Reading Bridge, mostly paved.", "https://greatruns.com/reading-england-river-thames-paths/"),
      s("park", "Prospect Park", "Reading’s largest open space, with tennis and basketball courts.", "https://www.reading.gov.uk/leisure/outdoors/parks-outdoor-facilities-open-spaces/prospect-park"),
    ],
  },
  chester: {
    lead: "A lap of the city walls is two miles, and the old railway line gives you eight more without any traffic.",
    checked: XMAS,
    active: { pct: 69.1, area: "Cheshire West and Chester" },
    spots: [
      s("route", "City walls", "A 2-mile circuit, mostly on the walls. Take care in winter, it can be slippery.", CHESTER_RUNS),
      s("route", "Chester to Connah’s Quay", "Eight traffic-free miles on a former railway line, with a station at each end.", CHESTER_RUNS),
      s(["gym", "park"], "Westminster Park", "An outdoor gym and two running circuits.", "https://www.cheshirewestandchester.gov.uk/residents/leisure-parks-and-events/parks-and-open-spaces/parks-and-open-spaces-chester/westminster-park"),
      s("park", "The Meadows", "Fairly level riverside grass, left wild, so there are no hard paths.", "https://www.cheshirewestandchester.gov.uk/residents/leisure-parks-and-events/parks-and-open-spaces/parks-and-open-spaces-chester/the-meadows"),
    ],
  },
  "milton-keynes": {
    lead: "The redways take you almost anywhere without traffic, and four lakes and parks have free fitness trails.",
    checked: XMAS,
    active: { pct: 65.1, area: "Milton Keynes" },
    spots: [
      s(["gym", "park"], "Willen Lake", "A free trail with pull-up bars, parallel bars, magnetic kettlebells and suspension trainers.", "https://www.willenlake.org.uk/activities/fitness-trail/"),
      s("route", "The redways", "Traffic-free paths across the city, good for faster, flatter runs.", MK_RUNS),
      s("route", "Linford Wood", "A 5k parkrun every Saturday, mostly through the trees.", MK_RUNS),
      s("gym", "Lodge Lake", "A free fitness trail. Caldecotte Lake and Tattenhoe Valley Park have one too.", "https://www.theparkstrust.com/activities/trim-trails/trim-trail-at-willen-lake/"),
      s("route", "MK 25 Mile Challenge", "Waymarked from Howe Park Wood to Caldecotte Lake. Do it in one go or in bits.", "https://theparkstrust.com/activities/milton-keynes-25-mile-challenge"),
    ],
  },
  york: {
    lead: "York’s two best-known runs are easy to remember: the walls for 5k, the river for 10k.",
    checked: XMAS,
    active: { pct: 76.2, area: "York" },
    spots: [
      s("route", "City walls 5k", "Starts at the Minster and mostly follows the inside of the walls.", YORK_RUNS),
      s("route", "Riverside 10k", "Along the river by the Museum Gardens, Millennium Bridge and the racecourse.", YORK_RUNS),
      s("park", "Knavesmire", "A big open field round the racecourse, with a loop of about 1.5 miles.", "https://greatruns.com/york-uk-parks-and-moors-run/"),
      s("park", "Rowntree Park", "About a mile of landscaped paths and ponds.", "https://greatruns.com/york-uk-parks-and-moors-run/"),
      s("pool", "York Sport Village", "An 8-lane 25m pool, plus a 1km floodlit cycle circuit open to non-members.", "https://york.gov.uk/sport-leisure-facilities/york-sport-village"),
    ],
  },
  "stoke-on-trent": {
    lead: "Stoke-on-Trent has a big park in Hanley, a lake to walk round and two canals running through the city.",
    checked: XMAS,
    active: { pct: 60.4, area: "Stoke-on-Trent" },
    spots: [
      s("park", "Hanley Park", "About 63 acres, with a parkrun every Saturday.", "https://en.wikipedia.org/wiki/Hanley_Park"),
      s("park", "Central Forest Park", "49 hectares of open space.", "https://www.visitstoke.co.uk/stoke-cation/outdoors"),
      s("route", "Caldon Canal", "Runs from Stoke-on-Trent out to Froghall Wharf.", "https://www.visitstoke.co.uk/stoke-cation/outdoors"),
      s("route", "Westport Lake", "A footpath right round the main lake, and more paths in the woods.", "https://www.stoke.gov.uk/directory_record/331204/westport_lake"),
    ],
  },
  lincoln: {
    lead: "Lincoln has a big open common, lakeside trails, a canal path and a full-size athletics track.",
    checked: XMAS,
    spots: [
      s("park", "West Common", "100 hectares of open grassland. Horses graze here, so give them room.", LINCOLN_SPACES),
      s(["park", "route"], "Hartsholme Country Park", "Over 200 acres with woodland and lakeside trails.", LINCOLN_SPACES),
      s("route", "Fossdyke Canal Trail", "Towpath from Lincoln to Saxilby, for walking or cycling.", LINCOLN_SPACES),
      s("track", "Yarborough Leisure Centre", "A full-size outdoor athletics track, a 25m pool and a gym.", "https://www.better.org.uk/leisure-centre/lincoln/yarborough-leisure-centre"),
    ],
  },
};

export const spotsFor = (slug: string): TownSpots | undefined => TRAIN_SPOTS[slug];

/** The last time every town page changed in a way a reader would notice: new titles and descriptions, 22 Dec 2026. */
const ALL_TOWNS_UPDATED = "2026-12-22";
/** When a town page last changed, for the sitemaps. Only real changes count, or Google stops trusting the date. */
export const townUpdated = (slug: string) => {
  const spots = spotsFor(slug);
  return spots ? spotsChecked(spots) : ALL_TOWNS_UPDATED;
};

const names = (xs: TrainSpot[]) => {
  const n = xs.map((x) => x.name);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n.at(-1)}` : n[0];
};

/** Quick answers built from the same list, so the page never claims more than it shows. */
export function spotFaqs(town: string, t: TownSpots): { q: string; a: string }[] {
  const of = (k: SpotKind) => t.spots.filter((x) => x.kinds.includes(k));
  const out: { q: string; a: string }[] = [];
  const gyms = of("gym");
  if (gyms.length) {
    out.push({
      q: `Are there outdoor gyms in ${town}?`,
      a: `Yes. You’ll find outdoor gym equipment at ${names(gyms)}. A trainer can show you how to turn it into a full session.`,
    });
  }
  const tracks = of("track");
  if (tracks.length) {
    out.push({
      q: `Is there a running track in ${town}?`,
      a: `Yes, at ${names(tracks)}. Check the venue’s own page for public sessions before you go, because clubs and schools use tracks too.`,
    });
  }
  return out;
}
