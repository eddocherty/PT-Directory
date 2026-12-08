"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Props = { slug: string; name: string; when: string; place: string; date: string; colour: string; kind: string; plan?: { href: string; label: string } };

/** 9am UK time on race day, which is when most UK road races start. */
function raceMorning(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const noon = new Date(Date.UTC(y, m - 1, d, 12));
  const bst = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeZoneName: "short" }).format(noon).includes("BST");
  return Date.UTC(y, m - 1, d, bst ? 8 : 9);
}

/** A big ticking countdown to the next race on the list. Numbers only appear once the page is running in the browser. */
export function NextRaceCountdown({ slug, name, when, place, date, colour, kind, plan }: Props) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const target = raceMorning(date);
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [date]);
  const s = left === null ? null : Math.floor(left / 1000);
  const parts = [
    { n: s === null ? null : Math.floor(s / 86400), label: "days" },
    { n: s === null ? null : Math.floor((s % 86400) / 3600), label: "hours" },
    { n: s === null ? null : Math.floor((s % 3600) / 60), label: "mins" },
    { n: s === null ? null : s % 60, label: "secs" },
  ];
  return (
    <div className="border-t-2 border-ink">
      <p className="eyebrow mt-3 text-accent">Next race on the list</p>
      <Link href={`/races/${slug}`} className="group mt-2 block">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color: colour }}>
          <span className="inline-block h-2.5 w-2.5" style={{ background: colour }} aria-hidden /> {kind}
        </span>
        <span className="display mt-1 block text-2xl group-hover:text-accent sm:text-3xl">{name}</span>
        <span className="mt-1 block text-sm text-muted">{when} · {place}</span>
      </Link>
      <div className="mt-4 grid grid-cols-4 border-y border-line" aria-live="off">
        {parts.map((p, i) => (
          <div key={p.label} className={`py-3 ${i ? "border-l border-line pl-3" : ""}`}>
            <span className="block text-3xl font-bold tabular-nums leading-none sm:text-4xl">{p.n === null ? "–" : String(p.n).padStart(i ? 2 : 1, "0")}</span>
            <span className="mt-1 block text-xs text-muted">{p.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">To 9am on race day. Check the race’s own site for its start time.</p>
      {plan && <Link href={plan.href} className="btn mt-4">{plan.label}</Link>}
    </div>
  );
}
