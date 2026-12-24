"use client";

import { startTransition, useActionState } from "react";
import { submitRaceAction, type RequestState } from "@/app/actions";

export function RaceForm() {
  const [state, action, pending] = useActionState<RequestState, FormData>(submitRaceAction, {});
  if (state.ok)
    return <p className="bg-soft p-4">Thanks, we’ve got your race. We’ll check the date on your page and email you when it’s listed, or if we have a question.</p>;
  return (
    // Sent by hand so that an error doesn't clear everything the organiser typed.
    <form
      action={action}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="flex flex-col gap-4 text-sm">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex flex-col gap-1">
        Race name
        <input name="race" required maxLength={120} className="input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          Race date
          <input name="date" type="date" required className="input" />
        </label>
        <label className="flex flex-col gap-1">
          Distances
          <input name="distances" required maxLength={160} placeholder="e.g. Half marathon, 10K" className="input" />
        </label>
      </div>
      <label className="flex flex-col gap-1">
        Where it starts
        <input name="place" required maxLength={160} placeholder="e.g. Roundhay Park, Leeds" className="input" />
      </label>
      <label className="flex flex-col gap-1">
        Race website or entry page
        <input name="url" type="url" required maxLength={300} placeholder="https://" className="input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          Your name
          <input name="name" maxLength={120} autoComplete="name" className="input" />
        </label>
        <label className="flex flex-col gap-1">
          Your email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className="input" />
        </label>
      </div>
      <label className="flex flex-col gap-1">
        Anything else? (optional)
        <textarea name="message" rows={3} maxLength={1000} placeholder="More dates, or more races" className="input" />
      </label>
      {state.error && <p role="alert" className="font-semibold text-red-700">{state.error}</p>}
      <button disabled={pending} className="btn self-start">{pending ? "Sending…" : "Send your race"}</button>
      <p className="text-xs text-muted">We only use your name and email to deal with this listing. They’re never shown on the site.</p>
    </form>
  );
}
