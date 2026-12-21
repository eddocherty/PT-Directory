import "server-only";
import { NextResponse } from "next/server";
import { PROFILE_PLANS, getStripe, profilePriceId, type ProfilePlan } from "./stripe";

/** The Checkout box where an online sign-up tells us which listing is theirs (shown to ed in /admin). */
export const LISTING_FIELD = "listing";

/** The Checkout dropdown asking an online sign-up how they found us, so ed can see which route brings paying trainers. */
export const HEARD_FIELD = "heard";
export const HEARD_OPTIONS: { value: string; label: string }[] = [
  { value: "google", label: "Google or another search engine" },
  { value: "mylisting", label: "I found my own listing" },
  { value: "email", label: "An email from LocalPT" },
  { value: "wordofmouth", label: "Another trainer or a friend" },
  { value: "social", label: "Social media" },
  { value: "other", label: "Somewhere else" },
];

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
      custom_fields: [
        // A sign-up who came from their own listing is already linked, so only the rest are asked who they are.
        ...(trainer
          ? []
          : [
              {
                key: LISTING_FIELD,
                label: { type: "custom" as const, custom: "Business name and town" },
                type: "text" as const,
                text: { maximum_length: 120 },
              },
            ]),
        // ed's own £10 links come from his outreach, so only the public sign-up asks how they found us.
        ...(plan === "online"
          ? [
              {
                key: HEARD_FIELD,
                label: { type: "custom" as const, custom: "How did you hear about LocalPT?" },
                type: "dropdown" as const,
                optional: true,
                dropdown: { options: HEARD_OPTIONS },
              },
            ]
          : []),
      ],
      custom_text: {
        submit: {
          message: `${trainer ? `${price} a month for ${trainer.name}’s LocalPT profile` : `${price} a month for your LocalPT profile`}. Cancel any time. By subscribing you agree to our [profile terms](${origin}/profile-terms).`,
        },
      },
      success_url: `${origin}/join/thanks?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: plan === "online" ? `${origin}/register${trainer ? `?listing=${trainer.slug}` : ""}` : trainer ? `${origin}/trainers/${trainer.slug}` : origin,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch (e) {
    console.error("Stripe subscription checkout failed", e);
    return NextResponse.redirect(`${origin}/join/thanks?error=stripe`, 303);
  }
}
