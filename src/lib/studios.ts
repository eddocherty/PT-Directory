import { unstable_cache } from "next/cache";
import { groupByTown, type HyroxTown } from "./hyrox-towns";
import { getSupabase } from "./supabase";
import { allTrainers, type MentioningTrainer } from "./trainers";

/**
 * Personal training studios and private gyms: trainers whose own listing says they work from one. Search Console,
 * Dec 2026: about 600 impressions a week for "personal training studio" and "gym with personal trainers", at position 43,
 * because no page answered them. Pilates and yoga studios have their own pages and are left out.
 */

const PLACE = /\bstudios?\b|\b(?:private|personal training|PT|training|strength|functional fitness|fitness and lifestyle) gyms?\b|\btraining facility\b/i;
/** Wording that mentions a studio the trainer doesn't have. */
const NOT_THEIRS = /\blocal studio\b|\bran (?:his|her|their) own studios?\b|\bgym or studio\b|\bstudio or gym\b/i;
const MIND_BODY = ["pilates", "reformer-pilates", "yoga"];

const squeeze = (s: string | null) => (s ?? "").replace(/\s+/g, " ").trim();

/** What a listing says about its studio, or null when it isn't one. Exported so it is easy to check against real listings. */
export function studioNote(t: { name: string; headline: string | null; bio: string | null }): string | null {
  const headline = squeeze(t.headline);
  const bio = squeeze(t.bio);
  if (NOT_THEIRS.test(`${headline} ${bio}`) || !PLACE.test(`${t.name} ${headline} ${bio}`)) return null;
  const sentences = bio.split(/(?<=[.!?])\s+/).filter(Boolean);
  // "Training takes place in a private studio." says nothing the page doesn't, so those fall through to the opening line.
  return sentences.find((s) => PLACE.test(s) && !/^Training takes place in a private studio\.$/i.test(s)) ?? (PLACE.test(headline) ? `${headline.replace(/\.$/, "")}.` : (sentences[0] ?? headline));
}

export const allStudios = unstable_cache(
  async (): Promise<MentioningTrainer[]> => {
    const db = getSupabase();
    if (!db) return [];
    const notes = new Map<string, string>();
    for (let after = ""; ; ) {
      let q = db
        .from("trainers")
        .select("id, name, headline, bio")
        .eq("status", "published")
        .eq("is_sample", false)
        .neq("source", "puregym")
        .or(["name", "headline", "bio"].flatMap((c) => ["studio", "gym", "training facility"].map((w) => `${c}.ilike.%${w}%`)).join(","))
        .order("id")
        .limit(1000);
      if (after) q = q.gt("id", after);
      const { data, error } = await q;
      if (error) throw new Error(`allStudios failed: ${error.message}`);
      for (const r of data ?? []) {
        const note = studioNote(r);
        if (note) notes.set(r.id, note);
      }
      if (!data || data.length < 1000) break;
      after = data[data.length - 1].id;
    }
    return (await allTrainers())
      .filter((t) => notes.has(t.id) && t.in_person && !t.styles.some((s) => MIND_BODY.includes(s)))
      .map((t) => ({ ...t, mention: notes.get(t.id)! }))
      .sort((a, b) => (a.city ?? "zz").localeCompare(b.city ?? "zz") || a.name.localeCompare(b.name));
  },
  ["pt-studios-v2"],
  { revalidate: 21600 },
);

export type StudioTown = HyroxTown;

/** Towns with their own studios page: at least three based there, and not a near copy of a next-door town's list. */
export async function studioTowns(): Promise<StudioTown[]> {
  return groupByTown(await allStudios());
}
