import type { Metadata } from "next";
import { UnsubscribeForm } from "./form";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="display text-4xl">Unsubscribe</h1>
      <p className="mt-3 text-muted">Enter your email address and we’ll stop sending you marketing emails straight away.</p>
      <UnsubscribeForm />
    </div>
  );
}
