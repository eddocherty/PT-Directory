import type { Metadata } from "next";
import Link from "next/link";
import { OneRepMaxTool } from "@/components/CalcTools";
import { ToolPage } from "@/components/ToolPage";
import { finderTowns } from "@/lib/finder";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "One-rep max calculator: estimate your 1RM from any set",
  description: "Estimate your one-rep max for squat, bench, deadlift or any lift from a set of up to 12 reps, in kg or lb, with a table of training weights from 60% to 95%. Free, no sign-up.",
  alternates: { canonical: "/tools/one-rep-max-calculator" },
};

const FAQS = [
  { q: "How is my one-rep max estimated?", a: "With two well-known formulas. Epley: weight × (1 + reps ÷ 30). Brzycki: weight × 36 ÷ (37 − reps). They agree closely for sets of 2 to 10 reps; we show the average of the two." },
  { q: "Should I test my true max?", a: "You don’t need to. An estimate from a hard set of 3 to 8 reps is safer and good enough to plan training. If you do test a true max, warm up well and lift with a spotter or safety bars." },
  { q: "How do I use the percentage table?", a: "It shows working weights for different goals. Heavier sets of 85% and up (1 to 5 reps) build strength; 65 to 80% for 8 to 12 reps is the classic range for building muscle." },
];

export default async function Page() {
  return (
    <ToolPage
      path="/tools/one-rep-max-calculator"
      crumb="One-rep max calculator"
      title="One-rep max calculator"
      intro="Enter the weight and reps from a recent hard set. You’ll get an estimate of the most you could lift once, and the weights to use for strength and muscle work."
      tool={<OneRepMaxTool />}
      towns={await finderTowns("strength")}
      finder={{ heading: "Lift with a coach: find a strength trainer near you", fallback: { href: "/specialisms/strength", label: "All strength coaches" } }}
      faqs={FAQS}
      note="Lift within your ability and stop if anything hurts."
    >
      <p className="mt-6 max-w-3xl text-sm text-muted">New to the barbell? Read <Link href="/articles/how-to-start-lifting-weights" className="underline hover:text-ink">how to start lifting weights</Link>.</p>
    </ToolPage>
  );
}
