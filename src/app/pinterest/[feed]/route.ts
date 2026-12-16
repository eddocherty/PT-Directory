import { PIN_BOARDS, pinLink, releasedPins } from "@/lib/pins";
import { SITE_NAME, abs } from "@/lib/site";

// Re-checked hourly so each pin appears in its feed soon after its release time.
export const revalidate = 3600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS feed for one Pinterest board, e.g. /pinterest/pilates-for-beginners.xml. Pinterest auto-publishes new items as pins. */
export async function GET(_req: Request, { params }: { params: Promise<{ feed: string }> }) {
  const { feed } = await params;
  const board = feed.replace(/\.xml$/, "");
  const name = PIN_BOARDS[board];
  if (!name || !feed.endsWith(".xml")) return new Response("Not found", { status: 404 });

  const items = releasedPins(board)
    .map((p) => {
      const img = abs(`/pins/p/${p.id}.jpg`);
      return `<item><title>${esc(p.title)}</title><link>${esc(abs(pinLink(p)))}</link><guid isPermaLink="false">localpt-pin-${p.id}</guid><pubDate>${new Date(p.at).toUTCString()}</pubDate><description>${esc(p.description)}</description><enclosure url="${img}" type="image/jpeg" length="0"/><media:content url="${img}" medium="image" type="image/jpeg" width="1000" height="1500"/></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${esc(`${SITE_NAME}: ${name}`)}</title><link>${abs("/")}</link><description>${esc(name)}</description><language>en-gb</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
