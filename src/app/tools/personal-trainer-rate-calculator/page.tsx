import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage } from "@/components/ToolPage";
import { RateTool } from "@/components/TrainerTools";
import { TAX_YEAR } from "@/lib/pt-tax";

export const metadata: Metadata = {
  title: { absolute: "How much should I charge as a personal trainer? UK calculator" },
  description: `Work out your personal training session price from the take-home pay you want, after gym rent, costs, tax and National Insurance (${TAX_YEAR}). Free, no sign-up.`,
  alternates: { canonical: "/tools/personal-trainer-rate-calculator" },
};

const FAQS = [
  { q: "How is the price worked out?", a: "It starts with the take-home pay you want, works back to the profit you’d need before tax and National Insurance, adds your rent and other costs, and divides by the number of sessions you sell in a year. The answer is rounded up to a whole pound." },
  { q: "Which tax rates does it use?", a: `The ${TAX_YEAR} Income Tax rates for England, Wales and Northern Ireland or for Scotland, and Class 4 National Insurance at 6% on profits from £12,570 to £50,270 and 2% above that. It assumes you’re a sole trader and this is your only income.` },
  { q: "How many sessions a week should I put in?", a: "The number you’re paid for in a normal week, after cancellations. New trainers often overestimate this, so try a cautious figure as well as a hopeful one and see how much the price moves." },
  { q: "The price looks too high for my area. What can I change?", a: "Rent and empty slots usually make the biggest difference. Try a lower rent, a few more sessions, or small groups: if three people share an hour, put in the total they pay between them as your session price." },
  { q: "Does it save or send my numbers?", a: "No. The sums are done in your browser and nothing you type is stored or sent to us." },
];

export default function Page() {
  return (
    <ToolPage
      path="/tools/personal-trainer-rate-calculator"
      crumb="Personal trainer rate calculator"
      title="How much should you charge as a personal trainer?"
      intro="Start with what you want to live on, not what the trainer next door charges. Add your costs and get the session price that makes it work, after tax."
      tool={<RateTool />}
      faqs={FAQS}
      note="An estimate to help you plan, not tax or financial advice. Check GOV.UK or ask an accountant about your own situation."
      forTrainers
    >
      <p className="mt-6 max-w-3xl text-sm text-muted">
        Read next: <Link href="/articles/how-much-do-personal-trainers-earn-uk" className="underline hover:text-ink">what personal trainers really take home</Link> and{" "}
        <Link href="/articles/self-employed-personal-trainer-tax-uk" className="underline hover:text-ink">tax for self-employed trainers</Link>.
      </p>
    </ToolPage>
  );
}
