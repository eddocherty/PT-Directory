import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Red Hat Display (the site font) for next/og images: share cards and charts.
 *  Any route using this needs ./private/fonts/*.ttf in outputFileTracingIncludes (next.config.ts). */
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]> | null = null;
export const loadFonts = () =>
  (fonts ??= Promise.all(
    (["Regular", "Bold"] as const).map(async (w) => ({
      name: "Red Hat Display",
      data: await readFile(join(process.cwd(), "private", "fonts", `RedHatDisplay-${w}.ttf`)),
      weight: (w === "Bold" ? 700 : 400) as 400 | 700,
      style: "normal" as const,
    })),
  ));

