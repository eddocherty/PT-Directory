import type { Metadata } from "next";
import Link from "next/link";
import { MacroTool } from "@/components/CalcTools";
import { ToolPage } from "@/components/ToolPage";
import { finderTowns } from "@/lib/finder";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Macro calculator: protein, carbs and fat in grams",
  description: "Work out your daily calories and macros (protein, carbs and fat in grams, and per meal) to lose fat, stay the same or build muscle. Kg or stones. Free, no sign-up.",
  alternates: { canonical: "/tools/macro-calculator" },
};

const FAQS = [
  { q: "How are my calories worked out?", a: "With the Mifflin-St Jeor equation for the energy you use at rest, multiplied by your activity level. To lose fat we take off 500 calories a day (about 0.5 kg a week); to build muscle we add 250. We never go below 1,200 calories for women or 1,500 for men." },
  { q: "How are the macros split?", a: "Protein first, by body weight: 1.6 g per kg to stay the same, 1.8 g to build muscle and 2.0 g while losing fat, inside the 1.2 to 2.0 g range sports nutrition bodies give for people who train. Fat is a quarter of your calories (and never under 0.6 g per kg). Carbohydrate makes up the rest." },
  { q: "Do I have to hit the numbers exactly?", a: "No. Get protein roughly right each day and let carbs and fat move around it. Your weekly weight trend tells you more than any one day’s numbers." },
  { q: "Who should check with a professional first?", a: "Anyone with diabetes, kidney disease or another long-term condition, anyone pregnant or breastfeeding, and anyone with a history of disordered eating. Ask your GP or a registered dietitian." },
];

export default async function Page() {
  return (
    <ToolPage
      path="/tools/macro-calculator"
      crumb="Macro calculator"
      title="Macro calculator"
      intro="Pick your goal and pop in your details. You’ll get your daily calories split into protein, carbohydrate and fat, in grams a day and per meal."
      tool={<MacroTool />}
      towns={await finderTowns("weight-loss")}
      finder={{ heading: "Want a plan built for you? Find a trainer near you", fallback: { href: "/specialisms/weight-loss", label: "All weight loss trainers" } }}
      faqs={FAQS}
      note="General information, not medical or dietary advice."
    >
      <p className="mt-6 max-w-3xl text-sm text-muted">Just want the protein number? Use the <Link href="/tools/protein-calculator" className="underline hover:text-ink">protein calculator</Link>.</p>
    </ToolPage>
  );
}
