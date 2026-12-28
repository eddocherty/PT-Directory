import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { articleBy } from "@/lib/articles";
import { festiveCounts } from "@/lib/festive-parkruns";
import { hyroxEvents } from "@/lib/hyrox";
import { liveRaceHubs, type RaceHub } from "@/lib/races";

type Item = { href: string; label: string; note: string };

/** Today's date in the UK, as YYYY-MM-DD. */
const ukDate = (now: Date) => now.toLocaleDateString("en-CA", { timeZone: "Europe/London" });

/** The next two month race hubs that are live, from this month on. */
function monthHubs(now: Date): RaceHub[] {
  const ym = ukDate(now).slice(0, 7);
  return liveRaceHubs("month", now)
    .filter((h) => {
      const [m, y] = h.slug.split("-");
      const idx = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"].indexOf(m);
      return `${y}-${String(idx + 1).padStart(2, "0")}` >= ym;
    })
    .slice(0, 2);
}

/** What is worth a link from the home page right now, by date. Seasonal pages get Google's strongest page behind them while they matter. */
export function seasonalItems(now = new Date()): Item[] {
  const d = ukDate(now);
  const md = d.slice(5);
  const n = festiveCounts();
  const items: Item[] = [];
  const article = (slug: string, note: string) => {
    const a = articleBy(slug);
    if (a) items.push({ href: `/articles/${a.slug}`, label: a.headline, note });
  };
  if (md >= "12-01" && md <= "12-25") items.push({ href: "/christmas-parkruns", label: "Which parkruns are on Christmas Day", note: `${n.christmas} events` });
  if (md >= "12-01" || md === "01-01") items.push({ href: "/new-years-day-parkruns", label: "Which parkruns are on New Year’s Day", note: `${n.newYear} events` });
  if (md >= "12-01" && md <= "12-26") items.push({ href: "/boxing-day-races", label: "Boxing Day and New Year’s Day races", note: "Festive runs" });
  if (md >= "12-27" || md === "01-01") items.push({ href: "/new-years-day-races", label: "New Year’s Eve and New Year’s Day races", note: "Who still has places" });
  if (md >= "01-02" && md <= "12-14") items.push({ href: "/races/this-weekend", label: "Races on this weekend", note: "Near you" });
  if (md >= "12-15" || md <= "01-31") items.push({ href: "/january-fitness", label: "January fitness near you", note: "By town" });
  if (md >= "01-01" && md <= "01-12") article("quitters-day-how-not-to-give-up", "Article");
  if (md >= "01-01" && md <= "01-31") article("new-year-fitness-resolutions-that-last", "Article");
  const hyrox = hyroxEvents(now)[0];
  if (hyrox && items.length < 4) items.push({ href: "/hyrox", label: `HYROX ${hyrox.city} and the other UK dates`, note: hyrox.when.replace(/ \d{4}$/, "") });
  for (const h of monthHubs(now)) {
    if (items.length >= 4) break;
    items.push({ href: `/races/${h.slug}`, label: `Running races in ${h.name}`, note: "Dates and countdowns" });
  }
  return items.slice(0, 4);
}

/** A short "This week" row of links under the home page hero, in the site's timetable style. */
export function SeasonalStrip({ now = new Date() }: { now?: Date }) {
  const items = seasonalItems(now);
  if (!items.length) return null;
  return (
    <section aria-labelledby="this-week" className="border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h2 id="this-week" className="eyebrow text-accent">This week</h2>
        <ul className="mt-3 grid border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x) => (
            <li key={x.href} className="border-b border-line lg:border-r lg:last:border-r-0 lg:[&:not(:first-child)]:pl-5">
              <Link href={x.href} className="group flex h-full items-baseline justify-between gap-4 py-4 pr-3 font-semibold hover:text-accent">
                <span>{x.label}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted group-hover:text-accent">
                  {x.note} <Arrow className="h-3 w-3" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
