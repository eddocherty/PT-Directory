import type { Metadata } from "next";
import Link from "next/link";
import { BodyFatTool } from "@/components/CalcTools";
import { ToolPage } from "@/components/ToolPage";
import { finderTowns } from "@/lib/finder";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Body fat calculator: estimate your body fat with a tape measure",
  description: "Estimate your body fat percentage from your height, waist, neck and hips with the US Navy tape method, in cm or inches, and see which range you’re in. Free, no sign-up.",
  alternates: { canonical: "/tools/body-fat-calculator" },
};

const FAQS = [
  { q: "How does the tape method work?", a: "The US Navy formula uses your height and the difference between your waist and neck (plus hips for women) to estimate body fat. It was built from underwater weighing and is usually within 3 to 4 percentage points of a lab scan." },
  { q: "Where do the ranges come from?", a: "They’re the American Council on Exercise’s categories. Women: essential fat 10 to 13%, athletes 14 to 20%, fitness 21 to 24%, average 25 to 31%. Men: essential fat 2 to 5%, athletes 6 to 13%, fitness 14 to 17%, average 18 to 24%." },
  { q: "Is this better than BMI?", a: "It tells you something different. BMI only uses height and weight, so it can’t tell muscle from fat. A tape measure gets closer to where the weight is. Waist size on its own is also a useful health check." },
  { q: "How often should I measure?", a: "Every two to four weeks is plenty, at the same time of day and in the same way. Small changes from one week to the next are mostly noise." },
];

export default async function Page() {
  return (
    <ToolPage
      path="/tools/body-fat-calculator"
      crumb="Body fat calculator"
      title="Body fat calculator"
      intro="All you need is a tape measure. Enter your height and a few measurements to get an estimate of your body fat percentage, and the range it falls in."
      tool={<BodyFatTool />}
      towns={await finderTowns("weight-loss")}
      finder={{ heading: "Change it with a coach: find a trainer near you", fallback: { href: "/specialisms/weight-loss", label: "All weight loss trainers" } }}
      faqs={FAQS}
      note="An estimate, not a medical test. If you’re worried about your weight or health, talk to your GP."
    >
      <p className="mt-6 max-w-3xl text-sm text-muted">See also the <Link href="/tools/bmi-calculator" className="underline hover:text-ink">BMI calculator</Link> and the <Link href="/tools/calorie-calculator" className="underline hover:text-ink">calorie calculator</Link>.</p>
    </ToolPage>
  );
}
