import "server-only";
import type Stripe from "stripe";
import { BRAND } from "@/brand";
import { getAdminDb } from "./admin-db";
import { sendEmail } from "./email";
import { poundsLabel } from "./stripe";

// Emails ed when a trainer subscribes or cancels. Goes to ADMIN_NOTIFY_EMAIL (set in Vercel).
// Stripe also emails him about every payment, so this is a convenience, never the only record.
async function send(subject: string, lines: (string | null)[]) {
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!to) return;
  await sendEmail({ to, subject, text: lines.filter((l) => l !== null).join("\n") }).catch(() => {});
}

async function trainerName(id: string | null) {
  if (!id) return null;
  const { data } = await getAdminDb()!.from("trainers").select("name, slug").eq("id", id).maybeSingle();
  return data as { name: string; slug: string } | null;
}

function who(sub: Stripe.Subscription) {
  const c = typeof sub.customer === "string" ? null : (sub.customer as Stripe.Customer);
  return [c?.name, c?.email].filter(Boolean).join(", ") || "Unknown customer";
}

export const notifyEd = {
  /** A visitor left a review. It stays hidden until ed approves it in /admin > Reviews. */
  async newReview(r: { slug: string; author_name: string; author_email: string; rating: number; body?: string }) {
    const { data } = await (getAdminDb()?.from("trainers").select("name").eq("slug", r.slug).maybeSingle() ?? Promise.resolve({ data: null }));
    const name = (data as { name: string } | null)?.name ?? r.slug;
    await send(`New review to check: ${name} (${r.rating}/5)`, [
      `${r.author_name} (${r.author_email}) left a ${r.rating}-star review for ${name}.`,
      r.body ? `\n"${r.body}"\n` : "No written comment.",
      `It isn't on the site yet. Approve or reject it here: https://${BRAND.domain}/admin?tab=reviews`,
      `Listing: https://${BRAND.domain}/trainers/${r.slug}`,
    ]);
  },
  /** An organiser sent a race through /races/add. It is only a request: check it, then add it to the race list. */
  async newRace(from: string, details: string) {
    await send("New race to check", [`Sent by ${from}.`, "", details, "", `It isn't on the site yet. It's saved in https://${BRAND.domain}/admin under requests.`]);
  },
  async newSubscriber(sub: Stripe.Subscription, trainerId: string | null) {
    const t = await trainerName(trainerId);
    const pence = sub.items?.data?.[0]?.price?.unit_amount;
    const price = pence ? poundsLabel(pence) : "";
    await send(`New ${price} subscriber: ${t?.name ?? who(sub)}`, [
      `${who(sub)} just subscribed${price ? ` at ${price} a month` : ""}${sub.metadata?.plan === "online" ? " through the Register as a trainer page" : ""}.`,
      sub.metadata?.listing ? `They wrote their business and town as: ${sub.metadata.listing}` : null,
      sub.metadata?.heard ? `How they heard about us: ${sub.metadata.heard}` : sub.metadata?.plan === "online" ? "They didn't say how they heard about us." : null,
      t ? `Listing: https://${BRAND.domain}/trainers/${t.slug}` : "They paid through the general link, so link them to a listing in /admin > Paid profiles.",
      ``,
      `Get in touch to ask what they want on their page, then add it in /admin > Paid profiles.`,
    ]);
  },
  async cancelled(sub: Stripe.Subscription, trainerId: string | null) {
    const t = await trainerName(trainerId);
    await send(`Subscription cancelled: ${t?.name ?? who(sub)}`, [
      `${who(sub)} has cancelled. Their page is back to a free listing (their extras are kept in case they return).`,
      t ? `Listing: https://${BRAND.domain}/trainers/${t.slug}` : null,
    ]);
  },
};
