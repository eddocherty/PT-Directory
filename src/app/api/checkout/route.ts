import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { cleanGift } from "@/lib/gift";
import { ADDON_PRICE, addonFor, formatPrice, getProduct } from "@/lib/products";
import { SITE_NAME } from "@/lib/site";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

// The shop's "Buy" form posts here. We create a Stripe Checkout session and send the buyer to it.
export async function POST(req: Request) {
  const form = await req.formData();
  const slug = String(form.get("slug") ?? "");
  const product = getProduct(slug);
  const origin = new URL(req.url).origin;
  const back = (error: string) => NextResponse.redirect(`${origin}/shop/${encodeURIComponent(slug)}?error=${error}`, 303);

  if (!product) return NextResponse.redirect(`${origin}/shop`, 303);
  if (form.get("consent") !== "yes") return back("consent");
  if (form.get("uk") !== "yes") return back("uk");
  const stripe = getStripe();
  if (!stripe) return back("not-ready");

  // A random order id, kept in Stripe metadata. It goes in the receipt email so buyers can download again later.
  const order = randomUUID();
  // Optional extras ticked on the plan page: a second plan at a small price, and gift details.
  const addon = form.get("addon") === "yes" ? addonFor(product.slug) : undefined;
  const gift = form.get("gift") === "yes" ? cleanGift({ to: form.get("gift_to"), from: form.get("gift_from"), message: form.get("gift_message") }) : null;
  if (form.get("gift") === "yes" && !gift) return back("gift");
  const meta: Record<string, string> = { product: product.slug, order };
  if (addon) meta.addon = addon.slug;
  if (gift) {
    meta.gift_to = gift.to;
    if (gift.from) meta.gift_from = gift.from;
    if (gift.message) meta.gift_message = gift.message;
  }
  const names = addon ? `${product.name} and ${addon.name}` : product.name;
  const downloadUrl = `${origin}/api/download?order=${order}`;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // UK-only shop priced in pounds: don't let Stripe offer overseas buyers their own currency (it added a 4% fee).
      adaptive_pricing: { enabled: false },
      line_items: [product, ...(addon ? [addon] : [])].map((p, i) => ({
        quantity: 1,
        price_data: {
          currency: "gbp",
          unit_amount: i === 0 ? p.price : ADDON_PRICE,
          product_data: {
            name: `${p.name} (PDF${p.includes ? "s" : ""})${i ? `, add-on (usually ${formatPrice(p.price)})` : ""}${gift && i === 0 ? `, gift for ${gift.to}` : ""}`,
            description: p.description,
            images: origin.startsWith("https://") ? [`${origin}/shop/${p.slug}-cover.jpg`] : undefined,
          },
        },
      })),
      metadata: meta,
      payment_intent_data: { metadata: meta },
      invoice_creation: {
        enabled: true,
        invoice_data: {
          // The Consumer Contracts Regulations need the cancellation waiver confirmed on a durable medium: this receipt.
          description: `Thanks for buying ${names} from ${SITE_NAME}.${gift ? ` Your gift for ${gift.to} starts with a gift page made out to them.` : ""} Download your PDF${product.includes || addon ? "s" : ""} here: ${downloadUrl} . You asked for your download straight away and agreed that you lose your 14-day right to cancel once it is available. Your rights if the plan is faulty are not affected. Shop terms: ${origin}/shop/terms`,
          metadata: meta,
        },
      },
      // UK only: we check the billing country after payment and refund anything outside the UK.
      billing_address_collection: "required",
      allow_promotion_codes: true,
      custom_text: {
        submit: { message: `UK customers only. Your PDF download starts straight after payment, and we email you a link. See our [shop terms](${origin}/shop/terms).` },
      },
      success_url: `${origin}/shop/thanks?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/shop/${product.slug}`,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch (e) {
    console.error("Stripe checkout failed", e);
    return back("stripe");
  }
}
