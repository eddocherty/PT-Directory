import Stripe from "stripe";

// Server-only. The secret key lives in Vercel env vars, never in the browser or the repo.
let client: Stripe | null = null;
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}

export const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;
export const ORDER_ID = /^[a-f0-9-]{36}$/;

export type OrderCheck =
  | { status: "ok"; slug: string; email?: string | null; meta: Record<string, string> }
  | { status: "non-uk"; email?: string | null }
  | { status: "not-found" };

/**
 * Checks a paid order. Sales are UK only (avoids EU VAT on digital goods), so a paid order
 * with a non-UK billing address is refunded in full, once, and no download is given.
 */
export async function checkOrder(stripe: Stripe, ref: { sessionId?: string; order?: string }): Promise<OrderCheck> {
  let pi: Stripe.PaymentIntent | null = null;
  let country: string | null | undefined;
  let email: string | null | undefined;
  let slug: string | undefined;
  let meta: Record<string, string> = {};

  if (ref.sessionId && SESSION_ID.test(ref.sessionId)) {
    const s = await stripe.checkout.sessions.retrieve(ref.sessionId, { expand: ["payment_intent.latest_charge"] });
    if (s.payment_status !== "paid") return { status: "not-found" };
    pi = s.payment_intent as Stripe.PaymentIntent | null;
    country = s.customer_details?.address?.country;
    email = s.customer_details?.email;
    slug = s.metadata?.product;
    meta = { ...(s.metadata ?? {}) };
  } else if (ref.order && ORDER_ID.test(ref.order)) {
    const res = await stripe.paymentIntents.search({ query: `metadata['order']:'${ref.order}' AND status:'succeeded'`, limit: 1 });
    if (!res.data[0]) return { status: "not-found" };
    pi = await stripe.paymentIntents.retrieve(res.data[0].id, { expand: ["latest_charge"] });
    const charge = pi.latest_charge as Stripe.Charge | null;
    country = charge?.billing_details?.address?.country;
    email = charge?.billing_details?.email;
    slug = pi.metadata?.product;
    meta = { ...(pi.metadata ?? {}) };
  } else {
    return { status: "not-found" };
  }

  const charge = pi?.latest_charge as Stripe.Charge | null | undefined;
  if (!pi || !slug || charge?.refunded) return country && country !== "GB" ? { status: "non-uk", email } : { status: "not-found" };

  if (country !== "GB") {
    // Idempotency key means a refresh or a second click never refunds twice.
    await stripe.refunds.create({ payment_intent: pi.id, reason: "requested_by_customer" }, { idempotencyKey: `uk-only-${pi.id}` });
    return { status: "non-uk", email };
  }
  return { status: "ok", slug, email, meta };
}

// ---------------------------------------------------------------------------------------------
// Paid profiles. Two prices for the same service:
//   "call"   £10 a month, the price ed offers on the phone. He sends each trainer their own link
//            (/join/<their-slug>, or /join for someone not listed yet).
//   "online" £14.99 a month, the price on the public "Register as a trainer" page (/register/start).
// Stripe takes the payment and the trainer's profile switches to paid. Cancelling switches it back.

export type ProfilePlan = "call" | "online";
export const PROFILE_PLANS: Record<ProfilePlan, { key: string; pence: number; label: string }> = {
  call: { key: "localpt_profile_monthly_1000", pence: 1000, label: "£10" },
  online: { key: "localpt_profile_monthly_online_1499", pence: 1499, label: "£14.99" },
};
/** The price on the public sign-up page. */
export const ONLINE_PRICE_LABEL = PROFILE_PLANS.online.label;

/** A plan's monthly price, found by its lookup key so we never create duplicates. Made once, the first time. */
export async function profilePriceId(stripe: Stripe, plan: ProfilePlan = "call"): Promise<string> {
  const { key, pence } = PROFILE_PLANS[plan];
  const found = await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 });
  if (found.data[0]) return found.data[0].id;
  // Both prices sit on one Stripe product, so the dashboard shows them together.
  const sibling = await stripe.prices.list({ lookup_keys: Object.values(PROFILE_PLANS).map((p) => p.key), limit: 1 });
  const product = sibling.data[0]?.product;
  const price = await stripe.prices.create({
    currency: "gbp",
    unit_amount: pence,
    recurring: { interval: "month" },
    lookup_key: key,
    ...(product ? { product: typeof product === "string" ? product : product.id } : { product_data: { name: "LocalPT trainer profile" } }),
  });
  return price.id;
}

/** "£14.99" from a price in pence. */
export const poundsLabel = (pence: number) => `£${pence % 100 ? (pence / 100).toFixed(2) : pence / 100}`;

/** Statuses that keep a profile paid. past_due is a grace period while Stripe retries the card. */
export const PAID_STATUSES = new Set(["active", "trialing", "past_due"]);
