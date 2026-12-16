import type { Metadata } from "next";
import { BmiTool } from "@/components/CalcTools";
import { ToolPage } from "@/components/ToolPage";
import { finderTowns } from "@/lib/finder";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "BMI calculator for adults: kg or stones, with your healthy weight range",
  description: "Work out your BMI in metric or stones and feet, see which NHS range it falls in (including the lower cut-offs for some family backgrounds) and your healthy weight range. Free, no sign-up.",
  alternates: { canonical: "/tools/bmi-calculator" },
};

const FAQS = [
  { q: "What are the BMI ranges?", a: "For most adults: under 18.5 is underweight, 18.5 to 24.9 healthy, 25 to 29.9 overweight, 30 to 39.9 obese and 40 or more severely obese." },
  { q: "Why are there lower cut-offs for some people?", a: "People with a South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean family background have a higher risk of type 2 diabetes and heart disease at a lower BMI. NICE guidance (2022) uses 23 to 27.4 as overweight and 27.5 or more as obese for them." },
  { q: "Is BMI the whole story?", a: "No. It can’t tell muscle from fat, so strong or muscly people can read as overweight. Waist size helps too: NICE suggests keeping your waist to less than half your height." },
  { q: "Can children use it?", a: "No. Children’s BMI is compared against charts for their age and sex. Use the NHS BMI calculator for under-18s." },
];

export default async function Page() {
  return (
    <ToolPage
      path="/tools/bmi-calculator"
      crumb="BMI calculator"
      title="BMI calculator"
      intro="Your body mass index from your height and weight, in metric or stones and feet, with the NHS range it falls in and the healthy weight range for your height."
      tool={<BmiTool />}
      towns={await finderTowns("weight-loss")}
      finder={{ heading: "Want to change your number? Find a trainer near you", fallback: { href: "/specialisms/weight-loss", label: "All weight loss trainers" } }}
      faqs={FAQS}
      note="General information, not medical advice. If you’re worried about your weight, talk to your GP."
    />
  );
}
