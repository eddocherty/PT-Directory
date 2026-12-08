/**
 * Affiliate ("Ad") links. Each placement is a short list of shop links shown as ruled rows with "Ad" in front.
 *
 * House rules:
 * - Only on races, tools and kit-related articles. Never on trainer profiles, town pages, search results or home.
 * - Always below our own plan or tool, so our own content comes first.
 * - Every link is labelled "Ad", and a line above the rows says we earn a commission (ASA/CAP guidance:
 *   a note at the bottom of the page on its own is not enough).
 * - Labels must be true and plain: no "best", no prices, no invented reviews.
 * - Links are the network's tracking links (Awin). No affiliate scripts on our pages.
 *
 * A link with an empty `href` is hidden, and a placement with no live links shows nothing at all, so links can
 * be filled in one at a time as each programme approves LocalPT.
 */
export type AdLink = {
  /** What the reader gets, in plain words, e.g. "Running shoes and race-day kit". */
  label: string;
  /** The shop's name, shown on the right of the row. */
  merchant: string;
  /** Awin tracking link (https://www.awin1.com/cread.php?...). Empty until the programme approves us. */
  href: string;
};

export type AdPlacement = { title: string; links: AdLink[] };

export const AD_PLACEMENTS = {
  race: {
    title: "Kit for race day",
    links: [
      { label: "Running shoes, socks and race-day kit", merchant: "SportsShoes", href: "" },
      { label: "Running shoes from HOKA", merchant: "HOKA", href: "" },
      { label: "Budget running kit, gels and bottles", merchant: "Decathlon", href: "" },
    ],
  },
  pace: {
    title: "Kit for the miles",
    links: [
      { label: "Running shoes and winter running kit", merchant: "SportsShoes", href: "" },
      { label: "Budget running kit and head torches", merchant: "Decathlon", href: "" },
      { label: "Books on running", merchant: "Bookshop.org", href: "" },
    ],
  },
  protein: {
    title: "If you’d rather top up with a shake",
    links: [
      { label: "Protein powder and bars", merchant: "Myprotein", href: "" },
    ],
  },
  gifts: {
    title: "Where to shop for the gifts above",
    links: [
      { label: "Running gloves, socks and head torches", merchant: "SportsShoes", href: "" },
      { label: "Mats, resistance bands, kettlebells and dumbbells", merchant: "Decathlon", href: "" },
      { label: "Books on running, training and Pilates", merchant: "Bookshop.org", href: "" },
    ],
  },
  winter: {
    title: "Kit for dark, cold runs",
    links: [
      { label: "Head torches, gloves and reflective layers", merchant: "Decathlon", href: "" },
      { label: "Winter running jackets and tights", merchant: "SportsShoes", href: "" },
    ],
  },
  firstRun: {
    title: "Kit for your first runs",
    links: [
      { label: "Running shoes and running socks", merchant: "SportsShoes", href: "" },
      { label: "Budget running kit", merchant: "Decathlon", href: "" },
    ],
  },
  homeKit: {
    title: "Kit for training at home",
    links: [
      { label: "Mats, resistance bands, kettlebells and dumbbells", merchant: "Decathlon", href: "" },
    ],
  },
} satisfies Record<string, AdPlacement>;

export type AdPlacementKey = keyof typeof AD_PLACEMENTS;

/** The live links for a placement (those with a tracking link filled in). */
export const liveAds = (key: AdPlacementKey) => AD_PLACEMENTS[key].links.filter((l) => l.href);
