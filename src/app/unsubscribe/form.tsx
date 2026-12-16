"use client";

import { useActionState } from "react";
import { unsubscribeAction, type UnsubState } from "@/app/actions";

export function UnsubscribeForm() {
  const [state, action, pending] = useActionState<UnsubState, FormData>(unsubscribeAction, {});
  if (state.ok) return <p className="mt-6 bg-zap p-5 font-semibold">Done. You won’t get any more marketing emails from us.</p>;
  return (
    <form action={action} className="mt-6 flex flex-col gap-3 sm:flex-row">
      <input name="email" type="email" required autoComplete="email" aria-label="Your email" placeholder="Your email" className="input flex-1 text-base" />
      <button disabled={pending} className="btn whitespace-nowrap">{pending ? "One moment…" : "Unsubscribe"}</button>
      {state.error && <p className="text-sm font-semibold text-red-700">{state.error}</p>}
    </form>
  );
}
