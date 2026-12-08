import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PaceTool } from "@/components/Tools";
import { AdRows } from "@/components/AdRows";

export const metadata: Metadata = {
  title: "Running pace calculator: your pace per km and mile, and a half marathon time predictor",
  description: "Enter a recent 5K, 10K or half marathon time to see your pace per km and per mile, and a likely finish time for 10K, half marathon and marathon.",
  alternates: { canonical: "/tools/running-pace-calculator" },
};

const FAQS = [
  { q: "How is the finish time predicted?", a: "With Riegel’s formula, a long-standing rule of thumb that scales a known time to another distance (time × (new distance ÷ old distance) to the power 1.06). It assumes you’ve trained for the longer distance." },
  { q: "Why might I be slower than the prediction?", a: "Predictions from short races tend to be optimistic for long ones, especially a first half marathon or marathon, hilly courses, hot days, or if your long runs are short. Treat the number as a target to train towards, not a promise." },
  { q: "What’s a good pace for a first half marathon?", a: "One you can hold while still able to talk in short sentences. Most first-timers do best starting a little slower than their predicted pace and speeding up in the last few miles if they feel good." },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Running pace calculator", href: "/tools/running-pace-calculator" }]} className="mb-6" />
      <h1 className="display max-w-3xl text-4xl sm:text-6xl">Running pace calculator</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Your pace per km and per mile, and what a recent time suggests you could run over 10K, a half or a marathon.</p>
      <div className="mt-10"><PaceTool /></div>
      <section className="mt-14 max-w-3xl">
        <h2 className="display text-3xl">About the numbers</h2>
        <dl className="mt-4 border-t border-line">
          {FAQS.map((f) => (
            <div key={f.q} className="border-b border-line py-4">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1.5 text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-muted">Got a race in mind? <Link href="/races" className="underline decoration-line underline-offset-2 hover:text-accent">See UK races with a countdown for each</Link>, or <Link href="/tools/half-marathon-countdown" className="underline decoration-line underline-offset-2 hover:text-accent">work out when to start training</Link>.</p>
      </section>
      <AdRows placement="pace" className="mt-14 max-w-3xl" />
    </div>
  );
}
