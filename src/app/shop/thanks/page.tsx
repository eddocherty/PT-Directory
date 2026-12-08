import type { Metadata } from "next";
import Link from "next/link";
import { PlanCover } from "@/components/PlanCover";
import { getProduct, orderPlans, type Product } from "@/lib/products";
import { CONTACT_EMAIL } from "@/lib/site";
import { checkOrder, getStripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Thanks({ searchParams }: { searchParams: Promise<{ session_id?: string; order?: string }> }) {
  const { session_id = "", order = "" } = await searchParams;
  const stripe = getStripe();
  let product;
  let plans: Product[] = [];
  let giftTo: string | undefined;
  let email: string | null | undefined;
  let nonUk = false;
  if (stripe && (session_id || order)) {
    try {
      const res = await checkOrder(stripe, { sessionId: session_id, order });
      if (res.status === "ok") {
        product = getProduct(res.slug);
        plans = orderPlans(res.slug, res.meta);
        giftTo = res.meta.gift_to;
      }
      nonUk = res.status === "non-uk";
      if (res.status !== "not-found") email = res.email;
    } catch (e) {
      console.error("Stripe lookup failed", e);
    }
  }

  if (nonUk) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="display text-4xl">Sorry, UK customers only</h1>
        <p className="mt-4 text-muted">
          Our plans are only available to buyers with a UK billing address, so we’ve refunded your payment in full.
          It usually shows on your statement within 5 to 10 working days.
          Questions? Email <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <Link href="/online" className="btn mt-8">Find an online coach instead</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="display text-4xl">We couldn’t find that order</h1>
        <p className="mt-4 text-muted">
          If you’ve just paid, give it a moment and refresh this page. Your receipt email also has a download link.
          Still stuck? Email <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we’ll sort it.
        </p>
        <Link href="/shop" className="btn mt-8">Back to the shop</Link>
      </div>
    );
  }

  const dl = session_id ? `session_id=${encodeURIComponent(session_id)}` : `order=${encodeURIComponent(order)}`;
  return (
    <>
      <section className="bg-soft">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="eyebrow text-accent">Payment received</p>
          <h1 className="display mt-3 text-4xl sm:text-6xl">You’re all set.</h1>
          <p className="mt-4 text-lg text-muted">
            Thanks for buying <strong className="text-ink">{product.name}</strong>{plans.length > 1 && !product.includes ? <> and <strong className="text-ink">{plans[plans.length - 1].name}</strong></> : null}.
            {" "}{plans.length > 1 ? "Your PDFs are ready." : "Your PDF is ready."}
            {giftTo && <> Each one starts with a gift page made out to <strong className="text-ink">{giftTo}</strong>, ready to forward or print.</>}
          </p>
          {plans.length > 1 ? (
            <ul className="mx-auto mt-8 max-w-xl border-t border-ink text-left">
              {plans.map((p) => (
                <li key={p.slug} className="flex items-center gap-4 border-b border-line py-3">
                  <div className="w-12 shrink-0"><PlanCover p={p} sizes="48px" /></div>
                  <span className="min-w-0 flex-1 font-semibold">{p.name}</span>
                  <a href={`/api/download?${dl}&file=${p.slug}`} className="btn shrink-0">Download</a>
                </li>
              ))}
            </ul>
          ) : (
            <a href={`/api/download?${dl}`} className="btn mt-8 text-lg">Download your PDF</a>
          )}
          <p className="mt-4 text-sm text-muted">
            {email ? <>We’ve also emailed a receipt to {email} with a link to download {plans.length > 1 ? "them" : "it"} again.</> : <>Your receipt email also has a link to download {plans.length > 1 ? "them" : "it"} again.</>}
            {" "}Please keep it for your personal use.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-12">
        <div className="bg-accent p-8 text-paper">
          <h2 className="display text-3xl">Want someone in your corner?</h2>
          <p className="mt-2 text-paper/80">Work through your plan, then find a local personal trainer to build on it with a programme made just for you.</p>
          <Link href={product.goal ? `/specialisms/${product.goal}` : "/trainers"} className="btn-light mt-5">Find a local PT</Link>
        </div>
      </section>
    </>
  );
}
