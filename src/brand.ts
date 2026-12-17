/**
 * The brand, in one place. To rename the site, change these values (and rebuild the shop PDFs,
 * see shop-plans/src/lib.mjs in the project files). Nothing else in the code spells the name or domain.
 */
export const BRAND = {
  /** Shown in titles, copy and structured data. */
  name: "LocalPT",
  /** The logo: the first part in type, the second on a cobalt tag. */
  wordmark: ["Local", "PT"] as const,
  /** The signature line: home headline, share images, footer, email signature, social bios, pins and PDFs.
   *  The comma splits it into two lines on big headlines (second half in blue). */
  tagline: "Your local PT, found in seconds.",
  /** The production domain, without https:// or www. */
  domain: "localpt.co.uk",
  /** Old addresses that should redirect to the domain once it is live. */
  oldHosts: ["pt-directory-vf6t.vercel.app", "www.localpt.co.uk", "localpt.uk", "www.localpt.uk"],
  /** Our own profiles elsewhere, for structured data (Organization sameAs). Keep the same icon and bio on each. */
  profiles: ["https://uk.pinterest.com/localptuk/", "https://uk.trustpilot.com/review/localpt.co.uk"],
  /** Used in file names such as CSV exports. */
  slug: "localpt",
};
