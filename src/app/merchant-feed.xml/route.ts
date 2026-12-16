import { PRODUCTS } from "@/lib/products";
import { SITE_NAME, abs } from "@/lib/site";

// Product feed for Google Merchant Center free listings. Merchant Center fetches this URL on a schedule, so
// prices and titles here always match products.ts and the plan pages. UK buyers only; the delivery and
// faulty-only returns settings live in the Merchant Center account.
export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const items = PRODUCTS.map((p) => {
    const url = abs(`/shop/${p.slug}`);
    return `    <item>
      <g:id>${esc(p.slug)}</g:id>
      <g:title>${esc(p.seoTitle)}</g:title>
      <g:description>${esc(`${p.description} ${p.inside.join(". ")}. ${p.includes ? `${p.includes.length} printable A4 PDFs, ${p.pages} pages in all` : `${p.pages} pages, printable A4 PDF`}, instant download.`)}</g:description>
      <g:link>${esc(url)}</g:link>
      <g:image_link>${esc(abs(`/shop/${p.slug}-cover.jpg`))}</g:image_link>
${(p.includes ? p.includes.map((s) => `/shop/${s}-cover.jpg`) : [1, 2].map((n) => `/shop/previews/${p.slug}-${n}.jpg`))
  .map((img) => `      <g:additional_image_link>${esc(abs(img))}</g:additional_image_link>`).join("\n")}
      <g:availability>in_stock</g:availability>
      <g:price>${(p.price / 100).toFixed(2)} GBP</g:price>
      <g:brand>${esc(SITE_NAME)}</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>Training plans &gt; ${esc(p.short)}</g:product_type>
    </item>`;
  }).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${esc(SITE_NAME)} training plans</title>
    <link>${esc(abs("/shop"))}</link>
    <description>Printable PDF training plans from ${esc(SITE_NAME)}</description>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
