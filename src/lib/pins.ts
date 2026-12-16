import PIN_DATA from "./pins.json";

/**
 * Pinterest pins, published by Pinterest itself from one RSS feed per board (/pinterest/<board>.xml).
 * Connect each feed once in Pinterest: Settings > Bulk create Pins > Auto-publish, pick the matching board.
 * A pin only appears in its feed once its `at` time has passed, so the list below drips out about two a day.
 * Pin images live in public/pins/p/<id>.jpg (1000x1500, real Unsplash photos, credited on the image).
 * To add pins: add rows to pins.json with a later `at`, and their images to public/pins/p/.
 */
export type Pin = {
  id: string;
  board: string;
  /** Site path the pin links to. */
  link: string;
  title: string;
  description: string;
  /** When the pin may go out (UTC ISO). */
  at: string;
  photoCredit: string;
};

export const PIN_BOARDS: Record<string, string> = {
  "pilates-for-beginners": "Pilates for beginners",
  "reformer-pilates": "Reformer Pilates",
  "gym-workout-plans": "Gym workout plans for beginners",
  "couch-to-5k": "Couch to 5k and beginner running",
  "half-marathon-training": "Half marathon training",
  "high-protein": "High protein meals and nutrition",
  "pregnancy-postpartum": "Pregnancy and postpartum fitness",
  "new-year-fitness": "New Year fitness goals",
  "personal-trainer": "Personal trainer tips UK",
};

export const PINS: Pin[] = PIN_DATA as Pin[];

/** Pins for a board whose time has come, oldest first (Pinterest publishes a feed's oldest items first). */
export function releasedPins(board: string, now = Date.now()): Pin[] {
  return PINS.filter((p) => p.board === board && Date.parse(p.at) <= now).sort((a, b) => a.at.localeCompare(b.at));
}

/** Link with tags so visits from the Pinterest app (which sends no referrer) still count as Pinterest. */
export function pinLink(p: Pin): string {
  const sep = p.link.includes("?") ? "&" : "?";
  return `${p.link}${sep}utm_source=pinterest&utm_medium=social&utm_campaign=${p.board}`;
}
