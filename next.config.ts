import type { NextConfig } from "next";
import { BRAND } from "./src/brand";

// Once BRAND.domain is attached in Vercel, VERCEL_PROJECT_PRODUCTION_URL becomes that domain, and every
// request to the old *.vercel.app address is sent there with a permanent (308) redirect, keeping the path.
const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const customDomainLive = process.env.VERCEL_ENV === "production" && !!prodHost && !prodHost.endsWith(".vercel.app");

// Security headers on every page (20 Dec 2026 audit). Nothing on the site is meant to be shown inside another
// site's frame (the fitness map embed is a plain image), so framing is refused, which blocks clickjacking on /admin.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // "Near me" search uses the visitor's location on our own pages only.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in every response.
  poweredByHeader: false,
  // The whole stylesheet is about 9 KB, so it goes straight into the page instead of a separate request
  // that holds up the first paint on mobile.
  experimental: { inlineCss: true },
  // Town stats run one search per town (270 towns since Dec 2026), and many build pages wait on them at once.
  // Next's default of 60 seconds per page was too short for that on Vercel.
  staticPageGenerationTimeout: 240,
  // Google's image crawler fetched every article photo at 3840px wide (about 27 MB in two weeks), using crawl time a
  // new site needs for its pages. No layout shows a photo wider than 1120px, so 1920px covers 2x screens.
  images: { deviceSizes: [640, 750, 828, 1080, 1200, 1920] },
  // Bundle the encrypted plan PDFs with the download function only. They are never in public/.
  outputFileTracingIncludes: {
    "/api/download": ["./private/plans/*.pdf.enc", "./private/fonts/*.ttf"],
    "/charts/[image]": ["./private/fonts/*.ttf"],
    "/badge.svg": ["./private/fonts/*.ttf"],
    "/opengraph-image": ["./private/fonts/*.ttf"],
    // Town, specialism and neighbourhood share cards.
    "/locations/**": ["./private/fonts/*.ttf"],
  },
  async redirects() {
    // The old Guides section became Articles (27 Nov 2026). Permanent redirects keep old links and Google rankings.
    const moved = [
      { source: "/guides", destination: "/articles", permanent: true },
      { source: "/guides/:slug", destination: "/articles/:slug", permanent: true },
      // The shortlist (saved trainers) was removed on 28 Nov 2026: visitors have no accounts.
      { source: "/shortlist", destination: "/trainers", permanent: true },
    ];
    if (!customDomainLive) return moved;
    return [...moved, ...BRAND.oldHosts.map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: `https://${BRAND.domain}/:path*`,
      permanent: true,
    }))];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Plan covers rarely change, so phones can keep them for a week.
      { source: "/shop/:file*.jpg", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] }];
  },
};

export default nextConfig;
