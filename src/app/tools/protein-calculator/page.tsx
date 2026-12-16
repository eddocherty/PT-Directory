import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ProteinTool } from "@/components/Tools";
import { AdRows } from "@/components/AdRows";

export const metadata: Metadata = {
  title: "Protein calculator: how much protein do I need a day?",
  description: "Work out your daily protein in grams from your weight (kg or stones) and how you train, with per-meal amounts and everyday food examples. Free, no sign-up.",
  alternates: { canonical: "/tools/protein-calculator" },
};

const FAQS = [
  { q: "Where do the ranges come from?", a: "0.75 g per kg is the UK Reference Nutrient Intake for adults. 1.2 to 2.0 g per kg is the range sports nutrition bodies give for people who train regularly (American College of Sports Medicine and partners, 2016), with the top end for building muscle. 1.0 to 1.2 g per kg for active over-65s follows the PROT-AGE expert group (2013)." },
  { q: "Is more protein better?", a: "Not past these ranges. Extra protein doesn’t build more muscle on its own: training does, and protein supports it. Spreading it across the day tends to work better than one big serving." },
  { q: "Who should check with a professional first?", a: "Anyone with kidney disease or another long-term condition, and anyone pregnant or breastfeeding. Ask your GP, midwife or a registered dietitian." },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Protein calculator", href: "/tools/protein-calculator" }]} className="mb-6" />
      <h1 className="display max-w-3xl text-4xl sm:text-6xl">How much protein do you need a day?</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Pop in your weight and how you train. You’ll get a daily range in grams, roughly what that means per meal, and some everyday foods to put it in context.</p>
      <div className="mt-10"><ProteinTool /></div>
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
        <p className="mt-6 text-sm text-muted">General information, not medical or dietary advice.</p>
      </section>
      <AdRows placement="protein" className="mt-14 max-w-3xl" />
    </div>
  );
}
