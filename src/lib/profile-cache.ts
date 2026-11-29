import { revalidateTag } from "next/cache";

/**
 * Trainer profile pages keep their database reads in Vercel's cache for a few minutes, so a burst of
 * visitors (say after a round of outreach calls) doesn't send every view to Supabase. Anything that
 * changes a profile from /admin or Stripe calls refreshProfiles() so the change shows straight away.
 */
export const PROFILE_TAG = "trainer-profiles";
export const PROFILE_TTL = 300;

export function refreshProfiles() {
  try {
    revalidateTag(PROFILE_TAG);
  } catch {
    // Called while a page is rendering (the Stripe thank-you page): the short cache time covers it.
  }
}
