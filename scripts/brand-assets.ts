/**
 * Regenerates the static brand files from src/brand.ts and the site font, so every icon matches the logo.
 * Run after changing the brand name or colours:  npx tsx scripts/brand-assets.ts
 * Writes: src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico and public/brand/* (wordmark + icon PNGs
 * for email signatures and social profile pictures).
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { iconSvg, wordmarkSvg } from "../src/lib/brand-mark";

const png = (svg: string, width: number) => sharp(Buffer.from(svg), { density: 300 }).resize({ width }).png().toBuffer();

/** An .ico holding PNG images (supported by every current browser). */
function ico(images: { size: number; data: Buffer }[]) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const o = 6 + i * 16;
    head.writeUInt8(size >= 256 ? 0 : size, o); head.writeUInt8(size >= 256 ? 0 : size, o + 1);
    head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(data.length, o + 8); head.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((x) => x.data)]);
}

async function main() {
  writeFileSync("src/app/icon.svg", iconSvg(64));
  writeFileSync("src/app/apple-icon.png", await png(iconSvg(180), 180));
  const sizes = [16, 32, 48];
  writeFileSync("src/app/favicon.ico", ico(await Promise.all(sizes.map(async (size) => ({ size, data: await png(iconSvg(size), size) })))));
  writeFileSync("public/brand/localpt-icon-1000.png", await png(iconSvg(1000), 1000));
  writeFileSync("public/brand/localpt-wordmark.svg", wordmarkSvg(40));
  writeFileSync("public/brand/localpt-wordmark-dark.svg", wordmarkSvg(40, true));
  writeFileSync("public/brand/localpt-wordmark.png", await png(wordmarkSvg(40), 360));
  writeFileSync("public/brand/localpt-wordmark-dark.png", await png(wordmarkSvg(40, true), 360));
  console.log("brand files written");
}
main();
