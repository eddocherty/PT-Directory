import { BRAND } from "@/brand";

/** Wordmark: the first part in type, the second on a cobalt tag, like a sign on a studio door.
 *  Square corners, same as the tab icon, badge, share images and emails (see src/lib/brand-mark.ts). */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`display inline-flex items-center gap-1 text-xl ${light ? "text-paper" : "text-ink"}`}>
      {BRAND.wordmark[0]}
      <span className={`px-1.5 py-0.5 text-[0.8em] leading-none tracking-normal ${light ? "bg-paper text-ink" : "bg-accent text-paper"}`}>{BRAND.wordmark[1]}</span>
    </span>
  );
}
