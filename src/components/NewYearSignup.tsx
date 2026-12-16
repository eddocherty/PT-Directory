"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState } from "react";
import { newYearSignupAction, type NewYearState } from "@/app/actions";

const SAMPLES = [
  { slug: "beginner-gym-plan", label: "Beginner gym plan" },
  { slug: "dumbbell-only-plan", label: "Dumbbell-only plan" },
  { slug: "high-protein-guide", label: "High-protein guide" },
  { slug: "postnatal-return-plan", label: "Postnatal return plan" },
  { slug: "first-half-marathon-plan", label: "First half marathon plan" },
];

const EMAILS = [
  ["1 Jan", "Pick a start you can keep, not a start you can brag about"],
  ["3 Jan", "Gym, home, running or a trainer: which first step suits you"],
  ["6 Jan", "Your first week, and the one habit that matters most"],
  ["10 Jan", "Why week three is where most people stop, and how not to"],
  ["15 Jan", "Choosing a race or a goal for the spring"],
];

/** Opt-in for the New Year email series. Signing up also unlocks the free sample pages of every plan. */
export function NewYearSignup() {
  const [state, action, pending] = useActionState<NewYearState, FormData>(newYearSignupAction, {});
  const path = usePathname();
  return (
    <section className="border-y-2 border-ink bg-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div>
          <p className="eyebrow text-accent">New Year emails</p>
          <h2 className="display mt-2 text-3xl sm:text-5xl">Starting in January? We’ll walk you through it.</h2>
          <p className="mt-3 max-w-xl text-muted">Five short emails from New Year’s Day: plain-English help to start well and keep going past week three. Free, and you can unsubscribe whenever you like.</p>
          <ol className="mt-5 max-w-xl border-t border-line">
            {EMAILS.map(([d, t]) => (
              <li key={d} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 border-b border-line py-2 text-sm">
                <span className="tabular-nums text-muted">{d}</span><span className="font-semibold">{t}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="self-center">
          {state.ok ? (
            <div className="bg-zap p-6">
              <p className="display text-2xl">You’re on the list</p>
              <p className="mt-1 text-sm text-muted">The first email arrives on 1 January. In the meantime, here are free sample pages from every plan:</p>
              <ul className="mt-3 border-t border-line">
                {SAMPLES.map((x) => (
                  <li key={x.slug}><a href={`/free/${x.slug}-sample.pdf`} download className="flex justify-between gap-4 border-b border-line py-2 text-sm font-semibold hover:text-accent"><span>{x.label}</span><span className="text-muted">PDF</span></a></li>
                ))}
              </ul>
            </div>
          ) : (
            <form action={action} className="bg-soft p-6">
              <input type="hidden" name="path" value={path ?? ""} />
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <label htmlFor="ny-email" className="font-semibold">Your email</label>
              <input id="ny-email" name="email" type="email" required autoComplete="email" className="input mt-2 w-full text-base" placeholder="you@example.com" />
              <label className="mt-4 flex items-start gap-3 text-sm">
                <input type="checkbox" name="consent" value="yes" required className="mt-1 h-4 w-4 accent-[var(--accent)]" />
                <span>Yes, send me the New Year emails. They mention LocalPT plans and trainers, and I can unsubscribe at any time.</span>
              </label>
              {state.error && <p className="mt-3 text-sm font-semibold text-red-700">{state.error}</p>}
              <button disabled={pending} className="btn mt-5">{pending ? "One moment…" : "Sign me up"}</button>
              <p className="mt-3 text-xs text-muted">Plus free sample pages from every plan, straight away. <Link href="/privacy" className="underline">Privacy</Link></p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
