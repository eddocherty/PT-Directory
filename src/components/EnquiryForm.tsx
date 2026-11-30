"use client";

import { useActionState, useState } from "react";
import { sendEnquiryAction, type RequestState } from "@/app/actions";
import { FITNESS_GOALS } from "@/lib/taxonomy";

/** demo: the example profile at /example. The form works on screen but sends nothing. */
export function EnquiryForm({ slug, firstName, demo = false }: { slug: string; firstName: string; demo?: boolean }) {
  const [state, action, pending] = useActionState<RequestState, FormData>(sendEnquiryAction, {});
  const [demoSent, setDemoSent] = useState(false);
  if (demoSent)
    return (
      <div className="bg-paper p-5">
        <p className="display text-2xl">That’s how it works</p>
        <p className="mt-1 text-sm">This is only an example, so nothing was sent. On your own page, enquiries like this come straight to your inbox, and Reply goes straight back to the client.</p>
      </div>
    );
  if (state.ok)
    return (
      <div className="bg-soft p-5">
        <p className="display text-2xl">Message sent!</p>
        <p className="mt-1 text-sm">{firstName} will get back to you by email. Time to get those trainers on.</p>
      </div>
    );
  return (
    <form
      action={demo ? undefined : action}
      onSubmit={demo ? (e) => { e.preventDefault(); setDemoSent(true); } : undefined}
      className="flex flex-col gap-3 text-sm"
    >
      <input type="hidden" name="slug" value={slug} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="Your name" className="input" aria-label="Your name" />
        <input name="email" type="email" required placeholder="Email" className="input" aria-label="Email" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="phone" type="tel" placeholder="Phone (optional)" className="input" aria-label="Phone" />
        <select name="goal" className="input" aria-label="Your main goal" defaultValue="">
          <option value="">Your main goal</option>
          {FITNESS_GOALS.map((g) => <option key={g.slug} value={g.name}>{g.name}</option>)}
        </select>
      </div>
      <textarea name="message" rows={4} className="input" aria-label="Your message" placeholder={`Tell ${firstName} a bit about you and what you want to achieve`} />
      {state.error && <p className="font-semibold text-red-700">{state.error}</p>}
      <button disabled={pending} className="btn">
        {pending ? "Sending…" : `Message ${firstName}`}
      </button>
    </form>
  );
}
