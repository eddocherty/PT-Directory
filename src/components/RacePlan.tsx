import Link from "next/link";
import { PlanCover } from "./PlanCover";
import { formatPrice, getProduct } from "@/lib/products";
import { PLAN_WEEKS, countdown, hasHalf, planWeeks, shortDate, type Race } from "@/lib/races";

/** What the LocalPT half marathon plan says about each week, from the plan page. Only the shape, never the sessions. */
const WEEK_NOTES: Record<number, string> = { 1: "Plan starts", 4: "Easier week", 8: "Easier week", 10: "Longest run, 17 km", 12: "Race week" };
/** Relative weekly running, drawn as bars. Builds from week 1 with easier weeks 4 and 8, peaks around week 10, eases into race week. */
const SHAPE = [50, 56, 62, 48, 66, 72, 80, 60, 88, 100, 82, 45];

/** The 12 weeks before a race as a ruled timetable strip: Monday dates, the plan's milestones, and where today falls. */
export function PlanStrip({ race, now = new Date() }: { race: Race; now?: Date }) {
  const weeks = planWeeks(race);
  const c = countdown(race, now);
  if (!weeks.length || !c) return null;
  return (
    <div>
      <ol className="grid grid-cols-4 gap-px border-y-2 border-ink bg-line sm:grid-cols-6 lg:grid-cols-12">
        {weeks.map((w, i) => {
          const current = c.planWeek === w.week;
          return (
            <li key={w.week} className={`relative flex min-h-[11rem] flex-col px-2 pb-2 pt-2.5 ${current ? "bg-zap" : "bg-paper"}`}>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Week</span>
              <span className={`display text-2xl tabular-nums ${current ? "text-accent" : ""}`}>{String(w.week).padStart(2, "0")}</span>
              <span className="whitespace-nowrap text-xs text-muted">{shortDate(w.start)}</span>
              <span className="mt-auto flex h-14 items-end" aria-hidden>
                <span className={`block w-full ${w.week === PLAN_WEEKS ? "bg-ink" : "bg-accent"}`} style={{ height: `${SHAPE[i]}%` }} />
              </span>
              <span className="mt-1.5 min-h-[2.2em] text-[11px] font-semibold leading-tight">{current ? "You are here" : WEEK_NOTES[w.week] ?? ""}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-xs text-muted">Bars show how the weekly running builds in the plan, not distances. Each week starts on a Monday.</p>
    </div>
  );
}

/** The sales card: the plan, timed to this race. Honest about late starts and about full marathons. */
export function RacePlanCard({ race, now = new Date() }: { race: Race; now?: Date }) {
  const plan = getProduct("first-half-marathon-plan")!;
  const c = countdown(race, now);
  if (!c || c.days < 0) return null;
  const half = hasHalf(race);
  let headline: string;
  let body: string;
  if (!half) {
    headline = `Building up to the ${race.name}?`;
    body = `Our plan is for a half marathon, not the full distance. Plenty of people run a half first on the way to their first marathon, and a running coach near you can build a marathon plan around your week.`;
  } else if (c.planWeek === 0) {
    headline = `Start on ${shortDate(c.planStart)} and finish at the ${race.name}`;
    body = `Our 12-week first half marathon plan lines up exactly: week 1 starts ${shortDate(c.planStart, true)} and week 12 is race week. Three runs and one short strength session a week, for anyone who can already run about 5 km.`;
  } else if (c.planWeek <= 3) {
    headline = `You’re in week ${c.planWeek} already. There’s still time.`;
    body = `A 12-week plan for this race started on ${shortDate(c.planStart)}. If you’re already running two or three times a week, you can pick the plan up at week ${c.planWeek} without cramming the missed weeks. If you’re starting from scratch, use the first weeks and finish a week or two short, or choose a later race.`;
  } else {
    headline = `${c.weeks} weeks to go: the plan is best kept for your next race`;
    body = `The plan for this race started on ${shortDate(c.planStart)}. With ${c.weeks} weeks left, don’t cram: keep your runs easy and consistent, and talk to a running coach if you need a short build. The plan is ready whenever you pick your next half.`;
  }
  return (
    <div className="grid gap-6 bg-zap p-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:p-8">
      <Link href={`/shop/${plan.slug}`} className="block w-28 sm:w-32"><PlanCover p={plan} sizes="128px" /></Link>
      <div>
        <p className="eyebrow text-accent">{half ? "Your training plan" : "Before the big one"}</p>
        <h2 className="display mt-2 text-2xl sm:text-3xl">{headline}</h2>
        <p className="mt-3 max-w-2xl text-muted">{body}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={`/shop/${plan.slug}`} className="btn">{half ? `Get the 12-week plan, ${formatPrice(plan.price)}` : `See the half marathon plan, ${formatPrice(plan.price)}`}</Link>
          <span className="text-sm text-muted">Printable PDF, instant download. Can be sent as a gift.</span>
        </div>
      </div>
    </div>
  );
}
