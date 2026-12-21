import "server-only";
import type Stripe from "stripe";
import { getAdminDb } from "./admin-db";
import { PAID_STATUSES } from "./stripe";
import { refreshProfiles } from "./profile-cache";
import { HEARD_FIELD, HEARD_OPTIONS, LISTING_FIELD } from "./join";

/**
 * Copies one Stripe subscription into our database and switches the trainer's profile on or off.
 * Called by the Stripe webhook, by the thank-you page and by the "Check Stripe" button in /admin,
 * so it is safe to run any number of times.
 */
export async function syncSubscription(sub: Stripe.Subscription): Promise<{ trainerId: string | null; paid: boolean }> {
  const db = getAdminDb();
  if (!db) throw new Error("SUPABASE_SERVICE_ROLE_KEY isn’t set.");
  const customer = typeof sub.customer === "string" ? null : (sub.customer as Stripe.Customer | Stripe.DeletedCustomer);
  const email = customer && !customer.deleted ? customer.email : null;
  const cardName = customer && !customer.deleted ? customer.name : null;
  // Online sign-ups type their business name and town at checkout (see rememberListing), so ed can tell who they are.
  const listing = sub.metadata?.listing?.trim();
  const name = listing ? `${listing}${cardName ? ` (${cardName})` : ""}` : cardName;
  const periodEnd = sub.items?.data?.[0]?.current_period_end;

  // Which trainer: the one in the link they paid through, or whoever ed has linked it to since.
  const { data: existing } = await db.from("subscriptions").select("trainer_id").eq("stripe_subscription_id", sub.id).maybeSingle();
  let trainerId: string | null = (existing?.trainer_id as string | null) ?? null;
  if (!trainerId && sub.metadata?.trainer_id) {
    const { data: t } = await db.from("trainers").select("id").eq("id", sub.metadata.trainer_id).maybeSingle();
    trainerId = (t?.id as string | null) ?? null;
  }

  const row = {
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    trainer_id: trainerId,
    status: sub.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    cancel_at_period_end: sub.cancel_at_period_end,
    updated_at: new Date().toISOString(),
    ...(email ? { email } : {}),
    ...(name ? { name } : {}),
  };
  const { error } = await db.from("subscriptions").upsert(row, { onConflict: "stripe_subscription_id" });
  if (error) throw new Error(`Saving the subscription failed: ${error.message}`);

  const paid = PAID_STATUSES.has(sub.status);
  if (trainerId) await refreshPaidFlag(trainerId);
  return { trainerId, paid };
}

/**
 * A trainer is paid while any of their subscriptions is live, while ed has switched them on by hand
 * (paid_manual, e.g. paid by bank transfer), or while their Rostra plan includes it (rostra_links.active).
 * Their main photo shows on cards only while paid.
 */
export async function refreshPaidFlag(trainerId: string, manual?: boolean): Promise<boolean> {
  const db = getAdminDb()!;
  const [{ data: subs }, { data: t }, { data: p }, { data: rostra }] = await Promise.all([
    db.from("subscriptions").select("status").eq("trainer_id", trainerId),
    db.from("trainers").select("is_paid, paid_since, paid_manual").eq("id", trainerId).maybeSingle(),
    db.from("paid_profiles").select("gallery").eq("trainer_id", trainerId).maybeSingle(),
    db.from("rostra_links").select("active").eq("trainer_id", trainerId).maybeSingle(),
  ]);
  if (!t) return false;
  const isManual = manual ?? (t.paid_manual === true);
  const paid = isManual || rostra?.active === true || (subs ?? []).some((s) => PAID_STATUSES.has(s.status as string));
  const photo = paid ? ((p?.gallery as string[] | undefined)?.[0] ?? null) : null;
  await db.from("trainers").update({
    is_paid: paid,
    paid_manual: isManual,
    paid_since: paid ? (t.paid_since ?? new Date().toISOString()) : null,
    image_url: photo,
  }).eq("id", trainerId);
  refreshProfiles();
  return paid;
}

/**
 * Copies what an online sign-up told us at checkout (their "Business name and town", and how they heard about us)
 * onto their Stripe subscription, so it shows in Stripe, in /admin and in ed's email. Safe to call more than once.
 */
export async function rememberListing(stripe: Stripe, session: Stripe.Checkout.Session): Promise<void> {
  const subId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
  if (!subId) return;
  const listing = session.custom_fields?.find((f) => f.key === LISTING_FIELD)?.text?.value?.trim();
  const heardValue = session.custom_fields?.find((f) => f.key === HEARD_FIELD)?.dropdown?.value;
  const heard = HEARD_OPTIONS.find((o) => o.value === heardValue)?.label;
  const meta: Record<string, string> = {
    ...(listing ? { listing: listing.slice(0, 120) } : {}),
    ...(heard ? { heard } : {}),
  };
  if (!Object.keys(meta).length) return;
  const sub = typeof session.subscription === "string" ? null : session.subscription;
  if (sub && Object.entries(meta).every(([k, v]) => sub.metadata?.[k] === v)) return;
  await stripe.subscriptions.update(subId, { metadata: meta });
}
