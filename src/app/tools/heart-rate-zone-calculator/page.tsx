import type { Metadata } from "next";
import Link from "next/link";
import { HeartRateTool } from "@/components/CalcTools";
import { ToolPage } from "@/components/ToolPage";
import { finderTowns } from "@/lib/finder";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Heart rate zone calculator: your 5 training zones in bpm",
  description: "Work out your maximum heart rate and five training zones from your age, with your resting heart rate for a closer fit. For running, cycling and gym cardio. Free, no sign-up.",
  alternates: { canonical: "/tools/heart-rate-zone-calculator" },
};

const FAQS = [
  { q: "How is my maximum heart rate worked out?", a: "With Tanaka’s formula, 208 minus 0.7 × your age, which a 2001 review of 351 studies found fits adults better than the old 220 minus age. Any formula is an average: your real maximum can be 10 beats or more either side." },
  { q: "What does adding my resting heart rate change?", a: "It switches to the Karvonen method, which sets each zone as a share of your heart rate reserve (maximum minus resting). Fitter people with a low resting heart rate get zones that start higher, which usually matches how the effort feels." },
  { q: "Which zone should I train in?", a: "Most endurance coaches suggest doing most of your weekly time easy, in zones 1 and 2, with a smaller amount of hard work in zones 4 and 5. Zone 2 is where you should be able to hold a conversation." },
  { q: "My watch shows different zones. Which is right?", a: "Watches use their own formulas, or a maximum they’ve measured from your workouts. A maximum from a real hard effort beats any formula, so if your watch has one, trust that." },
];

export default async function Page() {
  return (
    <ToolPage
      path="/tools/heart-rate-zone-calculator"
      crumb="Heart rate zone calculator"
      title="Heart rate zone calculator"
      intro="Enter your age, and your resting heart rate if you know it. You’ll get your estimated maximum heart rate and five training zones in beats a minute, with what each one is for."
      tool={<HeartRateTool />}
      towns={await finderTowns("running")}
      finder={{ heading: "Train with a coach: find a running coach near you", fallback: { href: "/specialisms/running", label: "All running coaches" } }}
      faqs={FAQS}
      note="If you have a heart condition or take medication that affects your heart rate, ask your GP before training by heart rate."
    >
      <p className="mt-6 max-w-3xl text-sm text-muted">Training for a race? Try the <Link href="/tools/running-pace-calculator" className="underline hover:text-ink">running pace calculator</Link> too.</p>
    </ToolPage>
  );
}
