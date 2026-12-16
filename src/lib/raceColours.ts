import type { Race } from "./races";

/**
 * One colour per kind of race, used as a small marker in race lists, on the race map and under the
 * distance links. The cobalt accent stays the half marathon colour, since most races are halves.
 */
export type RaceKind = "marathon" | "half" | "10k" | "trail" | "short";

export const RACE_KINDS: { kind: RaceKind; label: string; colour: string; hub: string }[] = [
  { kind: "marathon", label: "Marathon or longer than a half", colour: "#e0481b", hub: "marathons" },
  { kind: "half", label: "Half marathon", colour: "#2457c5", hub: "half-marathons" },
  { kind: "10k", label: "10K or 10 miles", colour: "#0f8a5f", hub: "10k-races" },
  { kind: "trail", label: "Trail", colour: "#9a6a1c", hub: "trail-races" },
  { kind: "short", label: "5K", colour: "#7a7f8a", hub: "5k-races" },
];

/** The race's headline kind: trail first (it says most about the day), then the longest road distance. */
export function raceKind(r: Race): RaceKind {
  const d = r.distances.map((x) => x.toLowerCase());
  if (d.includes("trail")) return "trail";
  const miles = Math.max(0, ...d.map((x) => parseFloat(x.match(/^([\d.]+) miles/)?.[1] ?? "0")));
  if (miles > 13.1 || d.some((x) => x === "marathon" || x === "ultra" || x.startsWith("marathon"))) return "marathon";
  if (d.some((x) => x.includes("half") || x.startsWith("metric"))) return "half";
  if (d.some((x) => x === "10k" || x === "10 miles")) return "10k";
  return "short";
}

export const kindColour = (k: RaceKind) => RACE_KINDS.find((x) => x.kind === k)!.colour;
export const raceColour = (r: Race) => kindColour(raceKind(r));
export const hubColour = (hubSlug: string) => RACE_KINDS.find((x) => x.hub === hubSlug)?.colour;
