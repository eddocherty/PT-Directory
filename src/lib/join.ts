import "server-only";
import { NextResponse } from "next/server";
import { PROFILE_PLANS, getStripe, profilePriceId, type ProfilePlan } from "./stripe";

/** The Checkout box where an online sign-up tells us which listing is theirs (shown to ed in /admin). */
export const LISTING_FIELD = "listing";

/**
 * Sends a trainer to Stripe to start their profile. ed's own links use the £10 phone price; the public
 * "Register as a trainer" page uses the £14.99 online price and asks for the business name and town.
 */
export async function startCheckout(req: Request, trainer: { id: string; slug: string; name: string } | null, plan: ProfilePlan = "call") {
  const origin = new URL(req.url).origin;
  const stripe = getStripe();
  if (!stripe) return NextResponse.redirect(`${origin}/join/thanks?error=not-ready`, 303);
  const meta: Record<string, string> = { plan, ...(trainer ? { trainer_id: trainer.id, trainer_slug: trainer.slug } : {}) };
  const price = PROFILE_PLANS[plan].label;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      // UK business priced in pounds: don't let Stripe offer overseas cards their own currency.
      adaptive_pricing: { enabled: false },
      line_items: [{ price: await profilePriceId(stripe, plan), quantity: 1 }],
      metadata: meta,
      subscription_data: { metadata: meta, description: trainer ? `LocalPT profile: ${trainer.name}` : "LocalPT profile" },
      client_reference_id: trainer?.id,
      allow_promotion_codes: false,
      ...(trainer
        ? {}
        : {
            custom_fields: [
              {
                key: LISTING_FIELD,
                label: { type: "custom", custom: "Business name and town" },
                type: "text",
                text: { maximum_length: 120 },
              },
            ],
          }),
      custom_text: {
        submit: {
          message: `${trainer ? `${price} a month for ${trainer.name}’s LocalPT profile` : `${price} a month for your LocalPT profile`}. Cancel any time. By subscribing you agree to our [profile terms](${origin}/profile-terms).`,
        },
      },
      success_url: `${origin}/join/thanks?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: trainer ? `${origin}/trainers/${trainer.slug}` : plan === "online" ? `${origin}/register` : origin,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch (e) {
    console.error("Stripe subscription checkout failed", e);
    return NextResponse.redirect(`${origin}/join/thanks?error=stripe`, 303);
  }
}
