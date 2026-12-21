import type { LinkItem } from "@/components/LinkList";

/**
 * The free calculators, linked from the town and specialism pages they suit (Dec 2026). Search Console showed the tool
 * pages with 479 impressions at position 53 and no clicks, and no town or specialism page linked to them.
 */
const TOOLS = {
  calories: { href: "/tools/calorie-calculator", label: "Calorie calculator" },
  macros: { href: "/tools/macro-calculator", label: "Macro calculator" },
  protein: { href: "/tools/protein-calculator", label: "Protein calculator" },
  bmi: { href: "/tools/bmi-calculator", label: "BMI calculator" },
  bodyFat: { href: "/tools/body-fat-calculator", label: "Body fat calculator" },
  oneRep: { href: "/tools/one-rep-max-calculator", label: "One-rep max calculator" },
  heart: { href: "/tools/heart-rate-zone-calculator", label: "Heart rate zone calculator" },
  pace: { href: "/tools/running-pace-calculator", label: "Running pace calculator" },
  half: { href: "/tools/half-marathon-countdown", label: "Half marathon countdown" },
  sessions: { href: "/tools/sessions-per-week", label: "How many PT sessions a week?" },
} satisfies Record<string, LinkItem>;

type Key = keyof typeof TOOLS;

const BY_TOPIC: Record<string, Key[]> = {
  "weight-loss": ["calories", "macros", "bmi"],
  "muscle-gain": ["protein", "macros", "oneRep"],
  strength: ["oneRep", "protein", "macros"],
  powerlifting: ["oneRep", "protein"],
  bodybuilding: ["macros", "protein", "bodyFat"],
  "competition-prep": ["macros", "bodyFat"],
  running: ["pace", "half", "heart"],
  endurance: ["heart", "pace", "half"],
  hiit: ["heart", "calories"],
  bootcamp: ["heart", "calories"],
  "general-fitness": ["sessions", "bmi", "calories"],
  confidence: ["sessions", "calories"],
  "older-adults": ["bmi", "heart"],
};

const DEFAULT: Key[] = ["sessions", "calories", "bmi"];

/** Up to three tools for a specialism, or general ones for a town page. */
export const toolLinks = (topic?: string): LinkItem[] => (topic && BY_TOPIC[topic] ? BY_TOPIC[topic] : DEFAULT).map((k) => TOOLS[k]);

/** Whether a specialism has tools of its own (town specialism pages only show tools that fit the specialism). */
export const hasToolLinks = (topic: string) => !!BY_TOPIC[topic];
