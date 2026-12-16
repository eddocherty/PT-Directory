import { SITE_NAME } from "@/lib/site";
import { AD_PLACEMENTS, liveAds, type AdPlacementKey } from "@/lib/affiliates";

/** The line that tells readers what "Ad" means. Shown above the rows, and at the top of articles that carry them. */
export function AdNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm text-muted ${className}`}>
      Links marked <strong className="font-bold text-ink">Ad</strong> are adverts: {SITE_NAME} earns a small commission if you buy something after clicking one. The price you pay doesn’t change.
    </p>
  );
}

/** Affiliate links as ruled timetable rows, each starting with "Ad". Renders nothing until a link is live. */
export function AdRows({ placement, className = "" }: { placement: AdPlacementKey; className?: string }) {
  const links = liveAds(placement);
  if (!links.length) return null;
  return (
    <aside aria-label="Adverts" className={className}>
      <h2 className="display text-2xl">{AD_PLACEMENTS[placement].title}</h2>
      <AdNote className="mt-2 max-w-2xl" />
      <ul className="mt-4 border-t border-line">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} rel="sponsored nofollow noopener" target="_blank" className="flex items-baseline justify-between gap-4 border-b border-line py-3 hover:text-accent">
              <span className="flex items-baseline gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">Ad</span>
                <span className="font-semibold">{l.label}</span>
              </span>
              <span className="whitespace-nowrap text-sm text-muted">{l.merchant} ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
