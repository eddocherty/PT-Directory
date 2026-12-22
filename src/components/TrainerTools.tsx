"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrow } from "./Arrow";
import { NumberBox, Options } from "./Tools";
import { TAX_YEAR, profitFor, takeHome, type Nation } from "@/lib/pt-tax";

const gbp = (x: number) => `£${Math.round(x).toLocaleString("en-GB")}`;

function MoneyBox({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label htmlFor={id} className="flex flex-col text-sm text-muted">
      {label}
      <span className="mt-1 flex items-center gap-2">
        <span aria-hidden className="text-base font-semibold text-ink">£</span>
        <input id={id} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))} className="input w-28 text-base tabular-nums text-ink" />
      </span>
    </label>
  );
}

function Line({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <li className="flex items-baseline justify-between gap-4 border-b border-paper/20 py-2.5">
      <span>{label}</span>
      <span className={`whitespace-nowrap tabular-nums ${strong ? "text-lg font-bold" : "font-semibold"}`}>{value}</span>
    </li>
  );
}

type Mode = "price" | "take";

/** "What should I charge?" and its reverse. Nothing typed here leaves the page. */
export function RateTool() {
  const [mode, setMode] = useState<Mode>("price");
  const [target, setTarget] = useState("25000");
  const [price, setPrice] = useState("35");
  const [sessions, setSessions] = useState("20");
  const [weeks, setWeeks] = useState("46");
  const [rent, setRent] = useState("400");
  const [other, setOther] = useState("1500");
  const [nation, setNation] = useState<Nation>("ruk");

  const perYear = (Number(sessions) || 0) * (Number(weeks) || 0);
  const costs = (Number(rent) || 0) * 12 + (Number(other) || 0);
  const ok = perYear > 0 && Number(weeks) <= 52 && (mode === "price" ? Number(target) > 0 : Number(price) > 0);
  // Rounded up to a whole pound, then worked forward again, so the breakdown always adds up to the price shown.
  const rate = mode === "take" ? Number(price) || 0 : ok ? Math.ceil((profitFor(Number(target), nation) + costs) / perYear - 1e-6) : 0;
  const sales = rate * perYear;
  const profit = sales - costs;
  const r = takeHome(Math.max(0, profit), nation);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-8 border border-line p-6 sm:p-8">
        <div>
          <p className="font-semibold">What do you want to know?</p>
          <Options<Mode> name="What to work out" value={mode} onChange={setMode} options={[{ value: "price", label: "What to charge" }, { value: "take", label: "What I’ll take home" }]} />
          <div className="mt-4">
            {mode === "price" ? (
              <MoneyBox id="rate-target" label="Take-home pay you want, a year" value={target} onChange={setTarget} />
            ) : (
              <MoneyBox id="rate-price" label="Your price for one session" value={price} onChange={setPrice} />
            )}
          </div>
        </div>
        <div>
          <p className="font-semibold">Your diary</p>
          <div className="mt-3 flex flex-wrap items-end gap-4">
            <NumberBox id="rate-sessions" label="Paid sessions a week" value={sessions} onChange={setSessions} max={99} />
            <NumberBox id="rate-weeks" label="Weeks a year" value={weeks} onChange={setWeeks} max={52} />
          </div>
          <p className="mt-2 text-xs text-muted">Count sessions people actually pay for, not the hours you’re available. 46 weeks leaves six for holidays, illness and bank holidays.</p>
        </div>
        <div>
          <p className="font-semibold">Your costs</p>
          <div className="mt-3 flex flex-wrap items-end gap-4">
            <MoneyBox id="rate-rent" label="Gym or studio rent, a month" value={rent} onChange={setRent} />
            <MoneyBox id="rate-other" label="Everything else, a year" value={other} onChange={setOther} />
          </div>
          <p className="mt-2 text-xs text-muted">Insurance, kit, courses, software, travel, park licences, website. The figures here are only a starting point, so put in your own.</p>
        </div>
        <div>
          <p className="font-semibold">Where you live</p>
          <Options<Nation> name="Where you live" value={nation} onChange={setNation} options={[{ value: "ruk", label: "England, Wales or N. Ireland" }, { value: "scotland", label: "Scotland" }]} />
        </div>
      </div>
      <div className="flex flex-col bg-accent p-6 text-paper sm:p-8" aria-live="polite">
        {!ok ? (
          <p className="display text-3xl">Fill in your numbers to see the answer</p>
        ) : (
          <>
            {mode === "price" ? (
              <p><span className="display text-6xl tabular-nums">{gbp(rate)}</span><span className="ml-2 text-lg font-semibold">a session</span></p>
            ) : (
              <p><span className="display text-6xl tabular-nums">{gbp(profit < 0 ? 0 : r.net)}</span><span className="ml-2 text-lg font-semibold">a year to take home</span></p>
            )}
            <p className="mt-3 text-paper/90">
              {profit < 0
                ? `Your costs are ${gbp(-profit)} more than your sessions bring in, so there’s nothing to take home yet.`
                : mode === "price"
                  ? `The lowest whole-pound price that leaves you ${gbp(Number(target))} a year after costs and tax. That’s about ${gbp(r.net / 12)} a month.`
                  : `About ${gbp(r.net / 12)} a month, or ${gbp(r.net / perYear)} of every ${gbp(rate)} session.`}
            </p>
            <ul className="mt-5 border-t border-paper/30">
              <Line label={`${perYear.toLocaleString("en-GB")} sessions at ${gbp(rate)}`} value={gbp(sales)} />
              <Line label="Rent and other costs" value={`−${gbp(costs)}`} />
              {profit >= 0 && (
                <>
                  <Line label="Income Tax" value={`−${gbp(r.tax)}`} />
                  <Line label="National Insurance (Class 4)" value={`−${gbp(r.ni)}`} />
                  <Line label="Yours to keep" value={gbp(r.net)} strong />
                </>
              )}
            </ul>
            {sales > 90_000 ? (
              <p className="mt-3 text-sm text-paper/90">Sales over £90,000 in any 12 months mean registering for VAT, which isn’t included here.</p>
            ) : sales > 20_000 ? (
              <p className="mt-3 text-sm text-paper/90">Watch your sales, not your profit: Making Tax Digital starts in April 2027 if they were over £30,000 in 2025 to 2026, and in April 2028 if they’re over £20,000 in 2026 to 2027.</p>
            ) : null}
            <p className="mt-3 text-xs text-paper/75">An estimate for a sole trader with no other income, using {TAX_YEAR} rates. Leaves out pensions, student loans and VAT. Your numbers stay on this page.</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link href="/tools/local-trainer-market" className="btn-light">See who else trains near you <Arrow /></Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */

export type MarketTopic = { slug: string; name: string; uk: number };
/** `counts` lines up with the topics list. `census` is fitness workers per 10,000 residents in the council area. */
export type MarketTown = { slug: string; name: string; near: number; online: number; home: number; counts: number[]; census?: { area: string; per10k: number } };

/** Pick a town: how many trainers we list within 10 miles, what they do, and what's thinner there than across the UK. */
export function MarketTool({ towns, topics, radius, censusAverage }: { towns: MarketTown[]; topics: MarketTopic[]; radius: number; censusAverage: number }) {
  const [slug, setSlug] = useState("");
  // Listings link here with their own town filled in: /tools/local-trainer-market#leeds
  useEffect(() => {
    const read = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (towns.some((t) => t.slug === h)) setSlug(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [towns]);

  const t = towns.find((x) => x.slug === slug);
  const ranked = t ? topics.map((p, i) => ({ ...p, n: t.counts[i], expected: p.uk * t.near })) : [];
  const top = [...ranked].filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 6);
  // "Thin" needs a fair number expected from the UK pattern, and clearly fewer here, so small towns don't throw up noise.
  const thin = ranked
    // Something can be among a town's commonest specialisms and still below the UK share; calling it thin would confuse.
    .filter((x) => x.expected >= 4 && x.n <= x.expected * 0.6 && !top.some((y) => y.slug === x.slug))
    .sort((a, b) => a.n / a.expected - b.n / b.expected)
    .slice(0, 5);
  const most = Math.max(1, ...top.map((x) => x.n));

  return (
    <div className="border-t-2 border-ink pt-6">
      <label className="flex max-w-sm flex-col text-sm text-muted">
        Your town
        <select
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            history.replaceState(null, "", `#${e.target.value}`);
          }}
          className="input mt-1 text-base text-ink"
        >
          <option value="" disabled>Choose a town</option>
          {towns.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
        </select>
      </label>
      <div aria-live="polite">
        {t && (
          <>
            <div className="mt-8 grid gap-6 bg-accent p-6 text-paper sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end sm:gap-10 sm:p-8">
              <p><span className="display block text-7xl tabular-nums">{t.near.toLocaleString("en-GB")}</span><span className="mt-2 block font-semibold">listed in and around {t.name}</span></p>
              <p className="text-paper/90">
                That’s everyone within {radius} miles, plus anyone further out whose nearest town is {t.name}. {t.online} coach online too, and {t.home || "none"} {t.home === 1 ? "is" : "are"} listed for home visits.
                {t.census && ` In the 2021 Census, ${t.census.area} had ${t.census.per10k} sports and fitness workers for every 10,000 residents. The figure for England and Wales was ${censusAverage}.`}
              </p>
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              <section>
                <h2 className="display text-2xl sm:text-3xl">What most of them do</h2>
                <ul className="mt-4 border-t border-ink">
                  {top.map((x) => (
                    <li key={x.slug} className="border-b border-line py-3">
                      <span className="flex items-baseline justify-between gap-4"><span className="font-semibold">{x.name}</span><span className="tabular-nums text-muted">{x.n}</span></span>
                      <span aria-hidden className="mt-2 block h-1 bg-accent" style={{ width: `${(x.n / most) * 100}%` }} />
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h2 className="display text-2xl sm:text-3xl">Thin on the ground</h2>
                {thin.length ? (
                  <>
                    <ul className="mt-4 border-t border-ink">
                      {thin.map((x) => (
                        <li key={x.slug} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                          <span className="font-semibold">{x.name}</span>
                          <span className="text-right text-sm tabular-nums text-muted">{x.n} here, {Math.round(x.expected)} if {t.name} matched the UK</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-sm text-muted">Few people list these near {t.name}. That could be a gap to fill, or a sign that few people there want it, so ask around before you retrain.</p>
                  </>
                ) : (
                  <p className="mt-4 border-t border-ink pt-4 text-muted">Nothing stands out. The mix around {t.name} is close to the rest of the UK, or there are too few trainers listed to say.</p>
                )}
              </section>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href={`/locations/${t.slug}`} className="btn">See every trainer near {t.name}</Link>
              <Link href="/for-trainers#find" className="btn-ghost text-sm">Check if you’re one of them</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
