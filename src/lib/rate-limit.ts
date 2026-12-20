import "server-only";
import { headers } from "next/headers";

/**
 * Best-effort brake on the public forms (per server instance, like the admin login brake).
 * Stops one visitor or bot from flooding ed's admin inbox, or a paying trainer's inbox, with forms.
 * Real visitors never get near the limits.
 */
const hits = new Map<string, number[]>();

export async function tooMany(bucket: string, max: number, windowMinutes: number): Promise<boolean> {
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const since = now - windowMinutes * 60_000;
  const recent = (hits.get(key) ?? []).filter((t) => t > since);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  // Keep memory small on a long-lived instance.
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => t > since)) hits.delete(k);
  return false;
}

export const SLOW_DOWN = "You’ve sent a few of these in a short time. Please wait a little while and try again.";
