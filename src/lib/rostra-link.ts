import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { unstable_cache } from "next/cache";
import { getAdminDb } from "./admin-db";
import { PROFILE_TAG, PROFILE_TTL } from "./profile-cache";

/**
 * Rostra subscribers get a LocalPT paid profile included in their Rostra plan. The two sites talk over
 * two signed calls, using one shared secret (ROSTRA_LOCALPT_SECRET, the same value in both Vercel projects):
 *   Rostra -> LocalPT  POST /api/rostra/sync        which listing is theirs, is their plan live, their profile
 *   LocalPT -> Rostra  POST {ROSTRA}/api/localpt/enquiry   an enquiry from their LocalPT page, into their Rostra inbox
 * Each body is signed as "x-rostra-signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of `${t}.${body}`>".
 */
export const SIGNATURE_HEADER = "x-rostra-signature";
const TOLERANCE_S = 300;
export const ROSTRA_API = (process.env.ROSTRA_API_URL ?? "https://rostra.coach").replace(/\/$/, "");

function secret(): string | null {
  const s = process.env.ROSTRA_LOCALPT_SECRET;
  return s && s.length >= 32 ? s : null;
}

export function sign(body: string, now = Math.floor(Date.now() / 1000)): string | null {
  const s = secret();
  if (!s) return null;
  return `t=${now},v1=${createHmac("sha256", s).update(`${now}.${body}`).digest("hex")}`;
}

/** True when the header is a fresh signature of this exact body. */
export function verify(body: string, header: string | null, now = Math.floor(Date.now() / 1000)): boolean {
  const s = secret();
  if (!s || !header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=", 2) as [string, string]));
  const t = Number(parts.t);
  if (!Number.isFinite(t) || Math.abs(now - t) > TOLERANCE_S || !/^[a-f0-9]{64}$/.test(parts.v1 ?? "")) return false;
  const want = createHmac("sha256", s).update(`${t}.${body}`).digest();
  return timingSafeEqual(want, Buffer.from(parts.v1, "hex"));
}

export type RostraLink = { trainer_id: string; rostra_trainer_id: string; active: boolean; booking_url: string | null };

export async function getRostraLink(trainerId: string): Promise<RostraLink | null> {
  const db = getAdminDb();
  if (!db) return null;
  const { data, error } = await db.from("rostra_links").select("trainer_id, rostra_trainer_id, active, booking_url").eq("trainer_id", trainerId).maybeSingle();
  if (error) return null; // table not made yet
  return (data as RostraLink | null) ?? null;
}

/** Visitors' copy, cached alongside the rest of the profile. */
export const cachedRostraLink = unstable_cache((trainerId: string) => getRostraLink(trainerId), ["rostra-link-v1"], {
  revalidate: PROFILE_TTL,
  tags: [PROFILE_TAG],
});

/**
 * Sends a LocalPT enquiry to the trainer's Rostra inbox. Returns false if Rostra didn't take it,
 * so the caller can fall back to email.
 */
export async function sendToRostra(rostraTrainerId: string, e: { name: string; email: string; phone?: string; goal?: string; message?: string }): Promise<boolean> {
  const body = JSON.stringify({ rostra_trainer_id: rostraTrainerId, ...e });
  const signature = sign(body);
  if (!signature) return false;
  try {
    const res = await fetch(`${ROSTRA_API}/api/localpt/enquiry`, {
      method: "POST",
      headers: { "content-type": "application/json", [SIGNATURE_HEADER]: signature },
      body,
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch (err) {
    console.error("rostra enquiry", err);
    return false;
  }
}
