import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse, type Font } from "opentype.js";
import { BRAND } from "@/brand";

/**
 * The LocalPT mark, drawn as SVG paths in the site's own font (Red Hat Display), so it looks the same
 * wherever it lands: the tab icon, the trainer badge on other people's websites, emails and pins.
 * One rule everywhere: "Local" in type, then "PT" in white on a square cobalt tag. No rounded corners.
 */
export const BRAND_COLOURS = { ink: "#111214", paper: "#ffffff", accent: "#2457c5", muted: "#5b5f66", line: "#d9dee8" } as const;

const cache: Partial<Record<"Bold" | "Regular", Font>> = {};
export function brandFont(weight: "Bold" | "Regular" = "Bold"): Font {
  const buf = readFileSync(join(process.cwd(), "private", "fonts", `RedHatDisplay-${weight}.ttf`));
  return (cache[weight] ??= parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer));
}

/** Text as an SVG path, with its advance width. `track` is letter spacing in em. */
function textPath(text: string, x: number, baseline: number, size: number, fill: string, weight: "Bold" | "Regular" = "Bold", track = 0) {
  const font = brandFont(weight);
  let cx = x;
  const parts: string[] = [];
  for (const g of font.stringToGlyphs(text)) {
    parts.push(g.getPath(cx, baseline, size).toPathData(2));
    cx += ((g.advanceWidth ?? 0) / font.unitsPerEm) * size + track * size;
  }
  return { d: `<path fill="${fill}" d="${parts.join("")}"/>`, width: cx - x - track * size };
}

/** Cap height of the font at a size, for centring the tag. */
const capHeight = (size: number) => {
  const f = brandFont("Bold");
  const h = (f.tables.os2 as { sCapHeight?: number } | undefined)?.sCapHeight ?? f.unitsPerEm * 0.7;
  return (h / f.unitsPerEm) * size;
};

/** The wordmark as SVG pieces at a given type size. Returns the markup and its width/height. */
export function wordmark(x: number, top: number, size: number, opts: { dark?: boolean } = {}) {
  const [a, b] = BRAND.wordmark;
  const ink = opts.dark ? BRAND_COLOURS.paper : BRAND_COLOURS.ink;
  const tagFill = opts.dark ? BRAND_COLOURS.paper : BRAND_COLOURS.accent;
  const tagText = opts.dark ? BRAND_COLOURS.ink : BRAND_COLOURS.paper;
  const cap = capHeight(size);
  const padY = size * 0.2;
  const tagH = cap + padY * 2;
  const baseline = top + padY + cap;
  const first = textPath(a, x, baseline, size, ink, "Bold", -0.03);
  const gap = size * 0.16;
  const tagSize = size * 0.86;
  const tagBaseline = top + padY + capHeight(tagSize) + (cap - capHeight(tagSize)) / 2;
  const padX = size * 0.2;
  const tagX = x + first.width + gap;
  const second = textPath(b, tagX + padX, tagBaseline, tagSize, tagText, "Bold", 0);
  const tagW = second.width + padX * 2;
  const svg = `${first.d}<rect x="${tagX.toFixed(2)}" y="${top.toFixed(2)}" width="${tagW.toFixed(2)}" height="${tagH.toFixed(2)}" fill="${tagFill}"/>${second.d}`;
  return { svg, width: first.width + gap + tagW, height: tagH };
}

/** The square app icon: "PT" in white on cobalt, edge to edge. */
export function iconSvg(px = 64) {
  const [, b] = BRAND.wordmark;
  const size = px * 0.56;
  const probe = textPath(b, 0, 0, size, "#fff", "Bold", -0.02);
  const x = (px - probe.width) / 2;
  const baseline = (px + capHeight(size)) / 2;
  const t = textPath(b, x, baseline, size, BRAND_COLOURS.paper, "Bold", -0.02);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px} ${px}" width="${px}" height="${px}"><rect width="${px}" height="${px}" fill="${BRAND_COLOURS.accent}"/>${t.d}</svg>`;
}

/** "Find me on LocalPT": the badge trainers put on their own sites. Light (default) or dark. */
export function badgeSvg(theme: "light" | "dark" = "light") {
  const dark = theme === "dark";
  const h = 44;
  const label = textPath("Find me on", 14, 27, 12.5, dark ? "#c9ced8" : BRAND_COLOURS.muted, "Regular");
  const mark = wordmark(14 + label.width + 8, 12, 17, { dark });
  const w = Math.ceil(14 + label.width + 8 + mark.width + 14);
  const bg = dark ? BRAND_COLOURS.ink : BRAND_COLOURS.paper;
  const stroke = dark ? BRAND_COLOURS.ink : BRAND_COLOURS.line;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Find me on ${BRAND.name}"><rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="${bg}" stroke="${stroke}"/>${label.d}${mark.svg}</svg>`;
}

/** The wordmark on its own, e.g. for an email signature or a pin footer. */
export function wordmarkSvg(size = 40, dark = false) {
  const pad = Math.round(size * 0.1);
  const m = wordmark(pad, pad, size, { dark });
  const w = Math.ceil(m.width + pad * 2);
  const h = Math.ceil(m.height + pad * 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${BRAND.name}">${m.svg}</svg>`;
}
