"use client";

import Link from "next/link";
import { useState } from "react";

type Addon = { slug: string; name: string; short: string; usual: string; price: string; pence: number };

const pounds = (pence: number) => `£${(pence / 100).toFixed(pence % 100 ? 2 : 0)}`;

/** The plan page's buy box: price, the optional add-on, "send as a gift", and the two checkout ticks. */
export function BuyForm({ slug, price, addon, error, limits }: { slug: string; price: number; addon?: Addon; error?: string; limits: { to: number; from: number; message: number } }) {
  const [withAddon, setWithAddon] = useState(false);
  const [gift, setGift] = useState(false);
  const [message, setMessage] = useState("");
  const total = price + (withAddon && addon ? addon.pence : 0);
  return (
    <form action="/api/checkout" method="post" className="mt-6 bg-soft p-6">
      <input type="hidden" name="slug" value={slug} />
      <p className="display text-4xl">{pounds(total)}</p>

      {addon && (
        <label className="mt-4 flex items-start gap-3 border-y border-line py-3 text-sm">
          <input type="checkbox" name="addon" value="yes" checked={withAddon} onChange={(e) => setWithAddon(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
          <span>
            <strong>Add the {addon.short.toLowerCase()} for {addon.price}</strong> <span className="text-muted">(usually {addon.usual}).</span>{" "}
            <Link href={`/shop/${addon.slug}`} className="underline" target="_blank">What’s in it</Link>
          </span>
        </label>
      )}

      <label className={`flex items-start gap-3 text-sm ${addon ? "mt-3" : "mt-4 border-t border-line pt-3"}`}>
        <input type="checkbox" name="gift" value="yes" checked={gift} onChange={(e) => setGift(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
        <span><strong>Send it as a gift.</strong> <span className="text-muted">The PDF opens with a page made out to them, ready to forward or print.</span></span>
      </label>
      {gift && (
        <div className="mt-3 grid gap-3 border-l-4 border-accent pl-4">
          <label className="text-sm font-semibold">Their name
            <input name="gift_to" required maxLength={limits.to} autoComplete="off" className="input mt-1 w-full text-base font-normal" placeholder="Sam" />
          </label>
          <label className="text-sm font-semibold">From <span className="font-normal text-muted">(optional)</span>
            <input name="gift_from" maxLength={limits.from} autoComplete="off" className="input mt-1 w-full text-base font-normal" placeholder="Alex" />
          </label>
          <label className="text-sm font-semibold">Message <span className="font-normal text-muted">(optional, {limits.message - message.length} characters left)</span>
            <textarea name="gift_message" rows={3} maxLength={limits.message} value={message} onChange={(e) => setMessage(e.target.value)} className="input mt-1 w-full text-base font-normal" placeholder="Happy Christmas! Here’s to a strong start to the new year." />
          </label>
        </div>
      )}

      <label className="mt-4 flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" value="yes" required className="mt-1 h-4 w-4 accent-[var(--accent)]" />
        <span>
          I’d like my download straight away. I understand that once the download is available I lose my 14-day right to cancel.{" "}
          <Link href="/shop/terms" className="underline">Shop terms</Link>
        </span>
      </label>
      <label className="mt-3 flex items-start gap-3 text-sm">
        <input type="checkbox" name="uk" value="yes" required className="mt-1 h-4 w-4 accent-[var(--accent)]" />
        <span>I’m buying from the UK. Plans are for UK customers only.</span>
      </label>
      {error && <p className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      <button className="btn mt-5 text-lg">{gift ? "Buy as a gift with secure checkout" : "Buy now with secure checkout"}</button>
      <p className="mt-3 text-xs text-muted">Payments are handled by Stripe. You’ll get your download straight after paying, plus a receipt email with a link to download it again.</p>
    </form>
  );
}
