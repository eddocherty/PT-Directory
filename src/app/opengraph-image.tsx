import { ImageResponse } from "next/og";
import { BRAND } from "@/brand";
import { TAGLINE_LINES } from "@/lib/site";
import { loadFonts } from "@/lib/og-fonts";

export const alt = `${BRAND.name}: ${BRAND.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The preview card shown when a link to the site is shared: the wordmark, then the signature line. */
export default async function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#f4f6fa", color: "#111214", fontFamily: "Red Hat Display" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 52, fontWeight: 700, letterSpacing: -1.5 }}>
          {BRAND.wordmark[0]}
          <div style={{ display: "flex", background: "#2457c5", color: "#fff", padding: "2px 12px", fontSize: 44, letterSpacing: 0 }}>{BRAND.wordmark[1]}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", gap: 20, fontSize: 104, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{TAGLINE_LINES[0].split(" ").map((w) => <span key={w}>{w}</span>)}</div>
          <div style={{ display: "flex", gap: 20, fontSize: 104, fontWeight: 700, letterSpacing: -3, lineHeight: 1, color: "#2457c5" }}>{TAGLINE_LINES[1].split(" ").map((w) => <span key={w}>{w}</span>)}</div>
          <div style={{ display: "flex", marginTop: 32, paddingTop: 22, borderTop: "2px solid #111214", fontSize: 28, color: "#5b5f66" }}>Independent personal trainers, Pilates instructors and small studios across the UK.</div>
        </div>
      </div>
    ),
    { ...size, fonts: await loadFonts() },
  );
}
