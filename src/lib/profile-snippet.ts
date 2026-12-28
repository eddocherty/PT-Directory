import type { Trainer } from "./trainers";
import { FITNESS_GOALS, nameFor } from "./taxonomy";

/** Google shows about 155 to 160 characters of a description. */
const SHOWN = 158;

/** Stock sentences that hundreds of write-ups share. True, but no reason to click one trainer over another. */
const STOCK = [/^Sessions focus on strength, posture and mobility\.$/i, /^Areas of focus include /i];

/** How a goal reads mid-sentence ("Helps with injury rehab and training over 50"). */
const GOAL_WORDS: Record<string, string> = {
  "general-fitness": "general fitness",
  "sports-performance": "sports performance",
  rehab: "injury rehab",
  "pre-post-natal": "pregnancy and postnatal training",
  "older-adults": "healthy ageing",
  "competition-prep": "competition prep",
  confidence: "building confidence",
};

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

type Facts = Pick<Trainer, "bio" | "headline" | "name" | "city" | "postcode_district" | "goals" | "home_visits" | "online">;

/**
 * What a trainer's search result says under the title. Search Console, 7 days to 26 Dec 2026: 91 profiles in the top 10
 * had 1,799 impressions and no clicks, with descriptions like "Offers in person in London. See specialisms and contact
 * them directly." It now opens with what sets the trainer apart, from their own write-up, then fills the space left with
 * facts the write-up hasn't mentioned.
 */
export function profileDescription(t: Facts): string {
  const sentences = (t.bio ?? "")
    .replace(/\s+/g, " ")
    .trim()
    // A full stop ends a sentence only when a capital follows, so "St. Albans" is the one thing to protect.
    .split(/(?<=[^.\s]{2}[.!?])(?<!\b(?:St|Dr|Mr|Mrs|Ms|No)\.)\s+(?=[A-Z0-9])/)
    .filter((s) => s && !STOCK.some((r) => r.test(s)));
  const headline = t.headline ? `${t.headline.trim().replace(/[.\s]+$/, "")}.` : "";
  const lead = sentences[0] && sentences[0].length <= SHOWN ? sentences.shift()! : headline || `${t.name}${t.city ? ` in ${t.city}` : ""}.`;

  let text = /[.!?]$/.test(lead) ? lead : `${lead}.`;
  const add = (s: string) => {
    if (s && text.length + s.length + 1 <= SHOWN) text += ` ${s}`;
  };
  for (const s of sentences) add(/[.!?]$/.test(s) ? s : `${s}.`);

  const said = (r: RegExp) => r.test(text);
  if (t.home_visits && !said(/home visit|your home|at home|mobile/i)) add("Home visits available.");
  if (t.online && !said(/online/i)) add("Online coaching too.");
  const goals = t.goals
    .map((g) => GOAL_WORDS[g] ?? nameFor(FITNESS_GOALS, g).toLowerCase())
    .filter((g) => !text.toLowerCase().includes(g.split(" ")[0]));
  for (const n of [3, 2, 1]) {
    const before = text;
    if (goals.length >= n) add(`Helps with ${list(goals.slice(0, n))}.`);
    if (text !== before) break;
  }
  const district = t.postcode_district?.trim().toUpperCase();
  if (district && !said(new RegExp(`\\b${district}\\b`))) add(`Based in ${district}.`);
  add("Contact them direct.");
  return text;
}
