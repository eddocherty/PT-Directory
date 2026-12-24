"use server";

import { headers } from "next/headers";
import { sendEnquiry, submitListingRequest, submitReview } from "@/lib/trainers";
import { recordEvent } from "@/lib/analytics";
import { SLOW_DOWN, tooMany } from "@/lib/rate-limit";

export type RequestState = { ok?: boolean; error?: string };

export async function sendListingRequest(_prev: RequestState, form: FormData): Promise<RequestState> {
  const kind = String(form.get("kind"));
  const email = String(form.get("email") ?? "").trim();
  if (!["removal", "correction"].includes(kind)) return { error: "Unknown request type." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Please enter a valid email address." };
  if (form.get("website")) return { ok: true }; // honeypot: silently drop bots
  if (await tooMany("request", 5, 60)) return { error: SLOW_DOWN };
  return submitListingRequest({
    kind: kind as "removal" | "correction",
    trainer_slug: String(form.get("listing") ?? "").trim() || undefined,
    requester_name: String(form.get("name") ?? "").trim(),
    requester_email: email,
    message: String(form.get("message") ?? "").trim().slice(0, 2000),
  });
}

const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function sendEnquiryAction(_prev: RequestState, form: FormData): Promise<RequestState> {
  if (form.get("website")) return { ok: true };
  const name = str(form, "name", 120);
  const email = str(form, "email", 200);
  if (!name) return { error: "Please tell the trainer your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (await tooMany("enquiry", 5, 60)) return { error: SLOW_DOWN };
  const slug = str(form, "slug", 200);
  const result = await sendEnquiry({
    slug, name, email, phone: str(form, "phone", 40), goal: str(form, "goal", 80), message: str(form, "message"),
  });
  if (result.ok) {
    await recordEvent({ kind: "contact", path: `/trainers/${slug}`, trainerSlug: slug, detail: "enquiry", headers: await headers() }).catch(() => {});
  }
  return result;
}

export async function submitReviewAction(_prev: RequestState, form: FormData): Promise<RequestState> {
  if (form.get("website")) return { ok: true };
  const rating = Number(form.get("rating"));
  const author_name = str(form, "name", 80);
  const author_email = str(form, "email", 200);
  if (!(rating >= 1 && rating <= 5)) return { error: "Pick a star rating." };
  if (!author_name) return { error: "Please add your name." };
  if (!EMAIL.test(author_email)) return { error: "Please enter a valid email address. We won’t show it." };
  if (await tooMany("review", 3, 60)) return { error: SLOW_DOWN };
  const review = { slug: str(form, "slug", 200), author_name, author_email, rating, body: str(form, "body") };
  const r = await submitReview(review);
  if (r.ok) {
    const { notifyEd } = await import("@/lib/notify");
    await notifyEd.newReview(review);
  }
  return r;
}

export type SampleState = { ok?: boolean; error?: string; slug?: string };

/** Free sample pages of a plan, in exchange for an email address. Saved with the service role (table is locked down). */
export async function requestSampleAction(_prev: SampleState, form: FormData): Promise<SampleState> {
  const { getProduct } = await import("@/lib/products");
  const slug = str(form, "slug", 80);
  if (!getProduct(slug)) return { error: "Unknown plan." };
  if (form.get("website")) return { ok: true, slug }; // honeypot
  const email = str(form, "email", 200).toLowerCase();
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  try {
    const { getAdminDb } = await import("@/lib/admin-db");
    const db = getAdminDb();
    if (db) {
      const { error } = await db.from("email_signups").insert({
        email,
        plan_slug: slug,
        marketing_ok: form.get("marketing") === "yes",
        source_path: str(form, "path", 200) || null,
      });
      if (error) console.error("email signup", error.message);
    }
  } catch (e) {
    console.error("email signup", e);
  }
  // Never hold the sample back because saving failed: the visitor did their part.
  return { ok: true, slug };
}

export type NewYearState = { ok?: boolean; error?: string };

/** "New Year emails": a short opt-in series sent from 1 January. Saved as a consented sign-up. */
export async function newYearSignupAction(_prev: NewYearState, form: FormData): Promise<NewYearState> {
  if (form.get("website")) return { ok: true }; // honeypot
  const email = str(form, "email", 200).toLowerCase();
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (form.get("consent") !== "yes") return { error: "Please tick the box so we know you’re happy to get the emails." };
  try {
    const { getAdminDb } = await import("@/lib/admin-db");
    const db = getAdminDb();
    if (db) {
      const { error } = await db.from("email_signups").insert({ email, plan_slug: "new-year-emails", marketing_ok: true, source_path: str(form, "path", 200) || null });
      if (error) console.error("new year signup", error.message);
    }
  } catch (e) {
    console.error("new year signup", e);
  }
  return { ok: true };
}

export type UnsubState = { ok?: boolean; error?: string };

/** Stops all marketing email to an address. Always says done, so nobody can test which addresses are on the list. */
export async function unsubscribeAction(_prev: UnsubState, form: FormData): Promise<UnsubState> {
  const email = str(form, "email", 200).toLowerCase();
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  try {
    const { getAdminDb } = await import("@/lib/admin-db");
    const db = getAdminDb();
    if (db) {
      const { error } = await db.from("email_signups").update({ unsubscribed_at: new Date().toISOString(), marketing_ok: false }).eq("email", email).is("unsubscribed_at", null);
      if (error) console.error("unsubscribe", error.message);
    }
  } catch (e) {
    console.error("unsubscribe", e);
  }
  return { ok: true };
}

/** Organisers sending a race for the race list. Saved with the other listing requests, marked NEW RACE; nothing goes live by itself. */
export async function submitRaceAction(_prev: RequestState, form: FormData): Promise<RequestState> {
  if (form.get("website")) return { ok: true }; // honeypot
  const race = str(form, "race", 120);
  const date = str(form, "date", 10);
  const place = str(form, "place", 160);
  const distances = str(form, "distances", 160);
  const url = str(form, "url", 300);
  const name = str(form, "name", 120);
  const email = str(form, "email", 200);
  if (!race || !place || !distances) return { error: "Please add the race name, where it starts and the distances." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toISOString().slice(0, 10)) return { error: "Please pick a race date that’s still to come." };
  if (!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(url)) return { error: "Please add the full link to the race’s website or entry page, starting with https://" };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (await tooMany("race", 10, 60)) return { error: SLOW_DOWN };
  const details = [`Race: ${race}`, `Date: ${date}`, `Start: ${place}`, `Distances: ${distances}`, `Link: ${url}`, str(form, "message", 1000) && `Notes: ${str(form, "message", 1000)}`].filter(Boolean).join("\n");
  const r = await submitListingRequest({ kind: "correction", requester_name: name, requester_email: email, message: `NEW RACE\n${details}` });
  if (r.ok) {
    const { notifyEd } = await import("@/lib/notify");
    await notifyEd.newRace(`${name || "an organiser"} (${email})`, details);
  }
  return r;
}
