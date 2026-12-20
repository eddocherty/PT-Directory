import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/admin-db";
import { refreshPaidFlag } from "@/lib/subscriptions";
import { SIGNATURE_HEADER, verify } from "@/lib/rostra-link";
import { abs } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => txt(x, 80)).filter(Boolean).slice(0, 20) : []);

/**
 * Rostra calls this whenever a Rostra trainer's LocalPT link or plan changes (and once a day for everyone linked).
 * Body: { rostra_trainer_id, localpt_trainer_id | null, active, profile }. Signed with ROSTRA_LOCALPT_SECRET.
 * Safe to call any number of times: it always ends with the listing matching what Rostra says.
 */
export async function POST(req: Request) {
  const body = await req.text();
  if (!verify(body, req.headers.get(SIGNATURE_HEADER))) return NextResponse.json({ error: "bad signature" }, { status: 401 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "not configured" }, { status: 503 });

  let input: Record<string, unknown>;
  try {
    input = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const rostraId = String(input.rostra_trainer_id ?? "");
  let listingId = input.localpt_trainer_id == null ? null : String(input.localpt_trainer_id);
  if (!UUID.test(rostraId) || (listingId !== null && !UUID.test(listingId))) return NextResponse.json({ error: "bad ids" }, { status: 400 });
  // ed can link a listing by its address (a trainer he has just added for them), not only by id.
  const slug = typeof input.localpt_slug === "string" && /^[a-z0-9-]{3,120}$/.test(input.localpt_slug) ? input.localpt_slug : null;
  if (!listingId && slug) {
    const { data: bySlug } = await db.from("trainers").select("id").eq("slug", slug).neq("status", "removed").maybeSingle();
    if (!bySlug) return NextResponse.json({ error: "listing not found" }, { status: 404 });
    listingId = bySlug.id as string;
  }
  const active = input.active === true;
  const p = (input.profile ?? {}) as Record<string, unknown>;
  const bookingUrl = txt(p.booking_url, 300);
  const profile = {
    name: txt(p.name, 120),
    business_name: txt(p.business_name, 120),
    headline: txt(p.headline, 200),
    bio: txt(p.bio, 6000),
    town: txt(p.town, 80),
    specialisms: list(p.specialisms),
    qualifications: list(p.qualifications),
    from_price_pence: Number.isInteger(p.from_price_pence) && (p.from_price_pence as number) > 0 ? (p.from_price_pence as number) : null,
    booking_url: /^https:\/\/rostra\.coach\/coach\/[a-z0-9-]+$/i.test(bookingUrl) ? bookingUrl : null,
  };

  const { data: before } = listingId
    ? await db.from("rostra_links").select("profile").eq("trainer_id", listingId).maybeSingle()
    : { data: null };
  // Any other listing this Rostra trainer was linked to before (they picked the wrong one, say) goes back to normal.
  const { data: old } = await db.from("rostra_links").select("trainer_id").eq("rostra_trainer_id", rostraId);
  for (const o of old ?? []) {
    if (o.trainer_id === listingId) continue;
    await db.from("rostra_links").delete().eq("trainer_id", o.trainer_id);
    await refreshPaidFlag(o.trainer_id as string);
  }
  if (!listingId) return NextResponse.json({ ok: true, paid: false });

  const { data: t } = await db.from("trainers").select("id, slug, status").eq("id", listingId).maybeSingle();
  if (!t || t.status === "removed") return NextResponse.json({ error: "listing not found" }, { status: 404 });

  // One listing, one Rostra trainer: never let a second account take over someone else's linked listing.
  const { data: taken } = await db.from("rostra_links").select("rostra_trainer_id").eq("trainer_id", listingId).maybeSingle();
  if (taken && taken.rostra_trainer_id !== rostraId) return NextResponse.json({ error: "listing already linked" }, { status: 409 });

  const { error } = await db.from("rostra_links").upsert({
    trainer_id: listingId, rostra_trainer_id: rostraId, active, booking_url: profile.booking_url, profile, synced_at: new Date().toISOString(),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (active) await seedPaidProfile(listingId, profile, (before?.profile as { bio?: string } | null)?.bio ?? null);
  const paid = await refreshPaidFlag(listingId);
  return NextResponse.json({ ok: true, paid, id: listingId, slug: t.slug, url: abs(`/trainers/${t.slug}`) });
}

/**
 * The paid page needs a paid_profiles row to show. Fill what's empty from their Rostra profile, and keep the
 * about text in step while it is still the one Rostra sent last time. Anything ed has written by hand is never overwritten.
 */
async function seedPaidProfile(trainerId: string, p: { bio: string; from_price_pence: number | null }, lastBio: string | null) {
  const db = getAdminDb()!;
  const { data: cur } = await db.from("paid_profiles").select("about, prices").eq("trainer_id", trainerId).maybeSingle();
  const row: Record<string, unknown> = { trainer_id: trainerId };
  if (p.bio && (!cur?.about || (lastBio && cur.about === lastBio && p.bio !== lastBio))) row.about = p.bio;
  if (!(cur?.prices as unknown[] | undefined)?.length && p.from_price_pence) {
    const pounds = p.from_price_pence % 100 ? (p.from_price_pence / 100).toFixed(2) : String(p.from_price_pence / 100);
    row.prices = [{ label: "Personal training sessions", price: `From £${pounds}`, note: "" }];
    row.prices_updated_at = new Date().toISOString().slice(0, 10);
  }
  if (!cur || Object.keys(row).length > 1) {
    row.updated_at = new Date().toISOString();
    await db.from("paid_profiles").upsert(row);
  }
}
