import { badgeSvg } from "@/lib/brand-mark";

/** "Find me on LocalPT" badge that listed trainers can put on their own site, linking to their profile.
 *  Drawn in the brand font from the brand config, so a rename changes it too. ?theme=dark gives the dark version. */
export function GET(req: Request) {
  const theme = new URL(req.url).searchParams.get("theme") === "dark" ? "dark" : "light";
  return new Response(badgeSvg(theme), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
}
