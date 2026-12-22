import { BRAND } from "@/brand";

export const SITE_NAME = BRAND.name;
export const TAGLINE = BRAND.tagline;
/** The signature line split at its first comma, for two-line headlines: ["Your local PT,", "found in seconds."]. */
export const TAGLINE_LINES = ((i) => (i > 0 ? [TAGLINE.slice(0, i + 1), TAGLINE.slice(i + 2)] : [TAGLINE, ""]))(TAGLINE.indexOf(",")) as [string, string];

/** The site's real home. Every canonical link, the sitemap and structured data point here once the domain is attached. */
export const CANONICAL_HOST = BRAND.domain;

// Vercel sets VERCEL_PROJECT_PRODUCTION_URL to the project's production domain. Until BRAND.domain is
// attached it is the *.vercel.app address, so canonical links keep pointing at an address that works.
const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const CUSTOM_DOMAIN_LIVE = !!prodHost && !prodHost.endsWith(".vercel.app");

export const SITE_URL = CUSTOM_DOMAIN_LIVE
  ? `https://${CANONICAL_HOST}`
  : prodHost
    ? `https://${prodHost}`
    : process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Only the production deployment is indexed. Preview builds tell search engines to stay away. */
export const INDEXABLE = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : false;

/** Rostra, our sister app for running a PT business (same owner). Linked from the footer, free listings and /register. */
export const ROSTRA_URL = "https://rostra.coach";

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@example.com";

export const abs = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

/** "17 December 2026", in UK time. */
export const ukDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

/**
 * The year that search titles carry ("Personal trainers in Leeds (2027)"). January is when the most people look for a
 * trainer, so it rolls over on 26 December, as the New Year searches start, and shows the coming year from then.
 */
export function titleYear(now = new Date()) {
  const [y, m, d] = now.toLocaleDateString("en-CA", { timeZone: "Europe/London" }).split("-").map(Number);
  return m === 12 && d >= 26 ? y + 1 : y;
}

/**
 * Google shows about 60 characters of a title (Dec 2026 audit: race, online, article and town-topic titles ran to 80-104
 * with " | LocalPT"). A title that would run long with the brand added is sent without it, so the words people search
 * for are what Google shows. Short titles keep the brand.
 */
export const SHOWN_TITLE = 62;

export function seoTitle(title: string): string | { absolute: string } {
  return title.length + ` | ${SITE_NAME}`.length > SHOWN_TITLE ? { absolute: title } : title;
}

/** The first of several wordings, best first, that Google will show in full. Falls back to the last (shortest) one. */
export const fitTitle = (...options: string[]) => seoTitle(options.find((t) => t.length <= SHOWN_TITLE) ?? options[options.length - 1]);
