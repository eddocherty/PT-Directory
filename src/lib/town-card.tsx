import { ImageResponse } from "next/og";
import { BRAND } from "@/brand";
import { loadFonts } from "@/lib/og-fonts";
import { H, UK_OUTLINE, W, x, y } from "@/lib/uk-outline";

export const CARD_SIZE = { width: 1200, height: 630 };

const INK = "#111214";
const BLUE = "#2457c5";
const MUTED = "#5b5f66";

/**
 * The share card for a town page (and its specialism and area pages): what the page offers, the real count, and
 * where the town is on a small UK map. Shown when the link is posted on Facebook, WhatsApp, Pinterest or X.
 */
export async function townCard({ eyebrow, place, count, noun, sub, lat, lng }: {
  /** "Personal trainers in" */
  eyebrow: string;
  /** "Leeds" */
  place: string;
  count: number;
  /** "local PTs" */
  noun: string;
  /** One short line under the count, e.g. the most common specialisms. */
  sub?: string;
  lat: number;
  lng: number;
}) {
  const big = place.length > 22 ? 58 : place.length > 20 ? 68 : place.length > 13 ? 84 : place.length > 10 ? 104 : 124;
  const scale = 4.6;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f4f6fa", color: INK, fontFamily: "Red Hat Display" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 44, fontWeight: 700, letterSpacing: -1.2 }}>
            {BRAND.wordmark[0]}
            <div style={{ display: "flex", background: BLUE, color: "#fff", padding: "2px 10px", fontSize: 38, letterSpacing: 0 }}>{BRAND.wordmark[1]}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: MUTED }}>{eyebrow}</div>
            <div style={{ display: "flex", fontSize: big, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02, marginTop: 6 }}>{place}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 30, paddingTop: 22, borderTop: `3px solid ${INK}`, maxWidth: 700 }}>
              <span style={{ fontSize: 72, fontWeight: 700, color: BLUE, letterSpacing: -2 }}>{count.toLocaleString("en-GB")}</span>
              <span style={{ fontSize: 36, fontWeight: 700 }}>{noun}</span>
            </div>
            {sub && <div style={{ display: "flex", fontSize: 28, color: MUTED, marginTop: 10, maxWidth: 700 }}>{sub}</div>}
          </div>
        </div>
        <div style={{ width: 340, display: "flex", alignItems: "center", justifyContent: "center", borderLeft: "2px solid #dde2ea" }}>
          <svg width={W * scale} height={H * scale} viewBox={`0 0 ${W} ${H}`}>
            <path d={UK_OUTLINE} fill="#dde2ea" />
            <circle cx={x(lng)} cy={y(lat)} r={3.2} fill={BLUE} fillOpacity={0.25} />
            <circle cx={x(lng)} cy={y(lat)} r={1.6} fill={BLUE} />
          </svg>
        </div>
      </div>
    ),
    { ...CARD_SIZE, fonts: await loadFonts() },
  );
}
