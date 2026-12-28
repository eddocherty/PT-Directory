/**
 * What each New Year's Eve and New Year's Day race's own page said about places and start times on CHECKED.
 * Only used on /new-years-day-races, always next to the date it was checked, because places go quickly.
 * A race with no entry here shows no status rather than a guess.
 */
export const NEW_YEAR_CHECKED = "2026-12-28";

export type Places = "open" | "full" | "waiting-list" | "closed";
export type NewYearStatus = { places?: Places; start?: string; note?: string };

export const NEW_YEAR_STATUS: Record<string, NewYearStatus> = {
  // New Year's Eve
  "bell-challenge-nye": { places: "open", start: "Any time from 7.30am", note: "Entries close 30 December" },
  "hogmanhoway-5k": { places: "open", start: "7.30pm", note: "Enter by midnight on 28 December to be safe. No entries on the day" },
  "marham-new-years-eve-10k": { places: "waiting-list", start: "11am" },
  "shrewsbury-nye-midnight-run": { places: "open", start: "11.45pm" },
  "st-albans-new-years-eve-10k": { places: "full", note: "No waiting list" },
  "trails-and-ales-nye-fell-race": { places: "full", note: "No entries on the day" },
  "winter-tolkien-trail": { places: "closed", start: "11am" },
  // New Year's Day
  "andy-osullivan-nyd-awakener": { start: "12 noon, juniors 11.30am", note: "Entries close 30 December" },
  "bell-challenge-nyd": { places: "open", start: "Any time from 7.30am", note: "Entries close 31 December" },
  "broadstone-quarter-marathon": { places: "open", start: "10.30am", note: "Entry on the day if there’s space" },
  "chard-flyer": { start: "11am", note: "Registration 9.30am to 10.30am" },
  "cleethorpes-new-years-day-10k": { places: "closed", start: "10am" },
  "clowbridge-5k-nyd": { places: "open", start: "11am", note: "Entries close 31 December" },
  "knacker-cracker": { places: "open", start: "11am", note: "Entries close soon" },
  "new-ash-green-10k": { places: "open", start: "10am", note: "Usually sells out. Very few entries on the day" },
  "saturn-new-years-day-run": { places: "open", start: "From 8.30am", note: "Entries close soon" },
  "serpentine-new-years-day-10k": { places: "open", start: "11am", note: "650 places. None guaranteed on the day" },
  "wymondham-new-years-day-10k": { places: "waiting-list", start: "10am" },
};

export const PLACES_LABEL: Record<Places, string> = {
  open: "Entries open",
  full: "Sold out",
  "waiting-list": "Full, waiting list open",
  closed: "Entries closed",
};
