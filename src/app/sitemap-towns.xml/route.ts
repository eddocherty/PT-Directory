import { abs } from "@/lib/site";
import { allTownStats, townIndexable } from "@/lib/stats";
import { CITIES } from "@/lib/taxonomy";
import { townUpdated } from "@/lib/train-spots";

export const revalidate = 21600;

/**
 * Just the town pages, the ones people search for most. They are in /sitemap.xml too, among 5,600 other addresses. A short
 * list of their own lets Search Console say how many towns Google has indexed, and which ones it hasn't.
 */
export async function GET() {
  const stats = await allTownStats();
  const urls = CITIES.filter((c) => townIndexable(stats[c.slug]))
    // Most trainers first, so the towns with the most to show lead the list.
    .sort((a, b) => stats[b.slug].own - stats[a.slug].own)
    .map((c) => `<url><loc>${abs(`/locations/${c.slug}`)}</loc><lastmod>${townUpdated(c.slug)}</lastmod></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
