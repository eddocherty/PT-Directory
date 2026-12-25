import { ACTIVE_ENGLAND, ACTIVE_SOURCE, ACTIVE_YEAR, SPOT_LABEL, spotsChecked, type TownSpots } from "@/lib/train-spots";

/** Parks, routes, outdoor gyms, tracks and pools in a town, each linked to the page the facts came from. */
export function TrainSpots({ town, data }: { town: string; data: TownSpots }) {
  const { lead, active, spots } = data;
  const checked = new Date(`${spotsChecked(data)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
  return (
    <div className="mb-16">
      <p className="eyebrow text-accent">Parks, routes and tracks</p>
      <h2 className="display mt-3 text-2xl sm:text-3xl">Where to train in {town}</h2>
      <p className="mt-3 max-w-2xl text-muted">{lead}</p>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
        <ul className="border-t border-ink">
          {spots.map((x) => (
            <li key={x.name} className="border-b border-line">
              <a href={x.url} rel="noopener" target="_blank" className="group grid gap-x-8 gap-y-1 py-3.5 sm:grid-cols-[15rem_minmax(0,1fr)_8rem] sm:items-baseline">
                <span className="font-semibold group-hover:text-accent">{x.name}</span>
                <span className="text-sm text-muted">{x.note}</span>
                <span className="text-sm text-muted sm:text-right">{x.kinds.slice(0, 2).map((k, i) => (i ? SPOT_LABEL[k].toLowerCase() : SPOT_LABEL[k])).join(", ")}</span>
              </a>
            </li>
          ))}
        </ul>
        {active && (
          <div className="self-start border-t border-ink pt-4">
            <p className="display text-5xl tabular-nums text-accent">{active.pct}%</p>
            <p className="mt-2 text-sm">
              of adults in {active.area} do at least 150 minutes of activity a week. The figure for England is {ACTIVE_ENGLAND}%.
            </p>
            <p className="mt-2 text-xs text-muted">
              <a href={ACTIVE_SOURCE} rel="noopener" target="_blank" className="underline decoration-line underline-offset-2 hover:text-accent">Public health profiles</a>, survey estimate, {ACTIVE_YEAR}.
            </p>
          </div>
        )}
      </div>
      <p className="mt-4 text-xs text-muted">Each name opens the page we checked, on {checked}. Look there for opening times before you travel.</p>
    </div>
  );
}
