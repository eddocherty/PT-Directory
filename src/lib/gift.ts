import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import { GIFT_LIMITS, type Product } from "@/lib/products";
import { CANONICAL_HOST } from "@/lib/site";

export type Gift = { to: string; from?: string; message?: string };

/** Tidies what a buyer typed: one line for names, no control characters, within the limits. */
export function cleanGift(raw: { to?: unknown; from?: unknown; message?: unknown }): Gift | null {
  const line = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  const to = line(raw.to, GIFT_LIMITS.to);
  if (!to) return null;
  const message = String(raw.message ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, GIFT_LIMITS.message);
  return { to, from: line(raw.from, GIFT_LIMITS.from) || undefined, message: message || undefined };
}

const INK = rgb(0x11 / 255, 0x12 / 255, 0x14 / 255);
const MUTED = rgb(0x6b / 255, 0x6b / 255, 0x68 / 255);
const LINE = rgb(0xc9 / 255, 0xce / 255, 0xd8 / 255);
const ACCENT = rgb(0x24 / 255, 0x57 / 255, 0xc5 / 255);
const ZAP = rgb(0xe4 / 255, 0xec / 255, 0xfb / 255);

let fonts: Promise<[Uint8Array, Uint8Array]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all(["Bold", "Regular"].map((w) => readFile(join(process.cwd(), "private", "fonts", `RedHatDisplay-${w}.ttf`)))).then(([b, r]) => [b, r] as [Uint8Array, Uint8Array]));

/** Drops characters the font can't draw (emoji and the like), so the page never shows empty boxes. */
function drawable(font: PDFFont, text: string) {
  const set = font.getCharacterSet();
  return [...text].filter((c) => c === "\n" || set.includes(c.codePointAt(0)!)).join("").replace(/[ \t]+/g, " ");
}

function wrap(font: PDFFont, text: string, size: number, width: number): string[] {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= width) { line = next; continue; }
      if (line) out.push(line);
      // A single word longer than the line gets cut into pieces.
      let w = word;
      while (font.widthOfTextAtSize(w, size) > width) {
        let i = w.length;
        while (i > 1 && font.widthOfTextAtSize(w.slice(0, i), size) > width) i--;
        out.push(w.slice(0, i));
        w = w.slice(i);
      }
      line = w;
    }
    out.push(line);
  }
  return out;
}

/** Puts a gift page, made out to the recipient, in front of a plan PDF. */
export async function withGiftPage(pdf: Uint8Array, plan: Product, gift: Gift): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdf);
  doc.registerFontkit(fontkit);
  const [boldBytes, regBytes] = await loadFonts();
  const bold = await doc.embedFont(boldBytes, { subset: true });
  const reg = await doc.embedFont(regBytes, { subset: true });
  const [W, H] = [595.28, 841.89]; // A4 in points
  const page = doc.insertPage(0, [W, H]);
  const M = 48; // side margin
  const width = W - M * 2;

  // Wordmark: "Local" in type, "PT" on a cobalt tag, as on the site and the plan covers.
  page.drawText("Local", { x: M, y: H - 70, size: 20, font: bold, color: INK });
  const lw = bold.widthOfTextAtSize("Local", 20);
  page.drawRectangle({ x: M + lw + 3, y: H - 74, width: 27, height: 21, color: ACCENT });
  page.drawText("PT", { x: M + lw + 6.5, y: H - 69, size: 15, font: bold, color: rgb(1, 1, 1) });

  // Big title, then the recipient's name, sized down until it fits on two lines.
  let y = H - 180;
  page.drawText("A gift for", { x: M, y, size: 30, font: bold, color: MUTED });
  const to = drawable(bold, gift.to) || "you";
  let size = 64;
  let lines = wrap(bold, to, size, width);
  while ((lines.length > 2 || lines.some((l) => bold.widthOfTextAtSize(l, size) > width)) && size > 28) lines = wrap(bold, to, (size -= 4), width);
  for (const l of lines.slice(0, 2)) { y -= size * 1.02; page.drawText(l, { x: M, y, size, font: bold, color: INK }); }

  // Thick cobalt bar under the name, the site's "button" mark.
  y -= 26;
  page.drawRectangle({ x: M, y, width: 120, height: 7, color: ACCENT });

  // The message, in a pale panel.
  const msg = gift.message ? drawable(reg, gift.message).trim() : "";
  if (msg) {
    const msgSize = 15;
    const msgLines = wrap(reg, msg, msgSize, width - 48).slice(0, 12);
    const h = msgLines.length * msgSize * 1.45 + 44;
    y -= 34 + h;
    page.drawRectangle({ x: M, y, width, height: h, color: ZAP });
    msgLines.forEach((l, i) => page.drawText(l, { x: M + 24, y: y + h - 24 - msgSize - i * msgSize * 1.45 + 3, size: msgSize, font: reg, color: INK }));
  }
  const from = gift.from ? drawable(bold, gift.from).trim() : "";
  if (from) {
    y -= 40;
    page.drawText(`With love from ${from}`.slice(0, 80), { x: M, y, size: 17, font: bold, color: INK });
  }

  // What the gift is: a ruled "timetable" row block, as on the plan covers.
  const rows: [string, string][] = [
    ["Your plan", drawable(bold, plan.name)],
    ["What it is", drawable(reg, plan.short)],
    ["Start", "Whenever you’re ready. Read the safety page first."],
  ];
  let ry = 210;
  page.drawLine({ start: { x: M, y: ry + 26 }, end: { x: W - M, y: ry + 26 }, thickness: 1.5, color: INK });
  for (const [k, v] of rows) {
    page.drawText(k, { x: M, y: ry, size: 10, font: reg, color: MUTED });
    page.drawText(wrap(bold, v, 12, width - 120)[0], { x: M + 120, y: ry, size: 12, font: bold, color: INK });
    page.drawLine({ start: { x: M, y: ry - 12 }, end: { x: W - M, y: ry - 12 }, thickness: 0.5, color: LINE });
    ry -= 38;
  }
  page.drawText(`Find a local personal trainer when you want someone in your corner: ${CANONICAL_HOST}`, { x: M, y: 56, size: 9, font: reg, color: MUTED });
  return doc.save();
}
