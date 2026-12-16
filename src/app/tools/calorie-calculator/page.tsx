import type { Metadata } from "next";
import { CalorieTool } from "@/components/CalcTools";
import { ToolPage } from "@/components/ToolPage";
import { finderTowns } from "@/lib/finder";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Calorie calculator: how many calories do I need a day?",
  description: "Work out how many calories you burn a day from your age, height, weight and activity, in kg or stones, plus a gentle target for losing or gaining weight. Free, UK units, no sign-up.",
  alternates: { canonical: "/tools/calorie-calculator" },
};

const FAQS = [
  { q: "How is it worked out?", a: "With the Mifflin-St Jeor equation, which estimates the energy your body uses at rest from your sex, age, height and weight. That’s multiplied by an activity factor, from 1.2 for mostly sitting to 1.9 for a physical job plus hard training." },
  { q: "How many calories should I cut to lose weight?", a: "The NHS suggests aiming to lose 0.5 to 1 kg (1 to 2 lb) a week. A cut of around 500 to 600 calories a day below what you burn is the usual rule of thumb for that." },
  { q: "Why is the NHS figure 2,000 or 2,500?", a: "Those are reference amounts for an average woman (2,000) and man (2,500), used on food labels. Your own needs depend on your size, age and how much you move, which is what this calculator adds." },
  { q: "Who should check with a professional first?", a: "Anyone under 18, pregnant or breastfeeding, with diabetes, an eating disorder or another long-term condition. Ask your GP or a registered dietitian." },
];

export default async function Page() {
  return (
    <ToolPage
      path="/tools/calorie-calculator"
      crumb="Calorie calculator"
      title="How many calories do you need a day?"
      intro="Add your age, height, weight and how active you are. You’ll get the calories that keep your weight steady, and a gentle target to lose or gain."
      tool={<CalorieTool />}
      towns={await finderTowns("weight-loss")}
      finder={{ heading: "Want help with it? Find a trainer near you", fallback: { href: "/specialisms/weight-loss", label: "All weight loss trainers" } }}
      faqs={FAQS}
      note="General information, not medical or dietary advice."
    />
  );
}
