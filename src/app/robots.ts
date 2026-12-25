import type { MetadataRoute } from "next";
import { INDEXABLE, abs } from "@/lib/site";

/** Search filters from src/lib/filters.ts, plus the free-text search box. */
const FILTER_PARAMS = ["style", "goal", "sport", "radius", "online", "home", "gender", "q", "location"];

export default function robots(): MetadataRoute.Robots {
  // Preview deployments must never compete with the real site in search results.
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // "?_rsc=" URLs are Next.js link-prefetch data, not pages. Search Console (18 Dec 2026) showed 84% of
      // Googlebot's visits going to them, while thousands of real pages waited to be crawled.
      //
      // Filtered searches (?style=, ?radius=, ?online= and the rest) are noindexed, yet Search Console (21 Dec 2026)
      // showed 407 of them crawled while 5,099 real pages waited. Each filter has a real page of its own (town,
      // specialism, online), so crawlers are kept off the filtered copies. "?page=" stays open: it is how crawlers
      // reach trainers further down a town's list.
      disallow: [
        "/admin",
        "/api/",
        "/shop/thanks",
        "/join",
        // "Upgrade it" links on every free listing: the same /register page with the listing filled in.
        "/register?listing=",
        "/register/start",
        "/*?_rsc=",
        "/*&_rsc=",
        ...FILTER_PARAMS.flatMap((p) => [`/*?${p}=`, `/*&${p}=`]),
      ],
    },
    sitemap: [abs("/sitemap.xml"), abs("/sitemap-towns.xml")],
  };
}
