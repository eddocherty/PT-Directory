import type { MetadataRoute } from "next";
import { INDEXABLE, abs } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Preview deployments must never compete with the real site in search results.
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // "?_rsc=" URLs are Next.js link-prefetch data, not pages. Search Console (18 Dec 2026) showed 84% of
      // Googlebot's visits going to them, while thousands of real pages waited to be crawled.
      disallow: ["/admin", "/api/", "/shop/thanks", "/join", "/*?_rsc=", "/*&_rsc="],
    },
    sitemap: abs("/sitemap.xml"),
  };
}
