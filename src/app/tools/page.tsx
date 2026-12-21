import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TOOLS, TRAINER_TOOLS } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Free fitness tools",
  description: "Quick, free tools: calorie, BMI and one-rep max calculators, running pace calculator, protein calculator, half marathon countdown, how many sessions with a trainer you need, and your training match.",
  alternates: { canonical: "/tools" },
};


function ToolList({ tools }: { tools: { href: string; title: string; text: string; time: string }[] }) {
  return (
    <ul className="mt-10 divide-y divide-line border-y border-line">
      {tools.map((t) => (
        <li key={t.href}>
          <Link href={t.href} className="group flex items-center justify-between gap-6 py-6">
            <div>
              <p className="display text-2xl group-hover:text-accent sm:text-3xl">{t.title}</p>
              <p className="mt-2 max-w-xl text-muted">{t.text}</p>
            </div>
            <span className="flex shrink-0 items-center gap-3 text-sm font-semibold text-muted"><span className="hidden sm:inline">{t.time}</span><Arrow className="h-5 w-5 text-ink transition group-hover:translate-x-1" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }]} className="mb-6" />
      <h1 className="display text-4xl sm:text-6xl">Free tools</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Quick answers before you spend a penny.</p>
      <ToolList tools={TOOLS} />
      <h2 className="display mt-16 text-3xl sm:text-4xl">For personal trainers</h2>
      <p className="mt-3 max-w-2xl text-muted">Run your own PT business? These two are for you. There are <Link href="/for-trainers" className="font-semibold underline hover:text-accent">guides for trainers</Link> as well.</p>
      <ToolList tools={TRAINER_TOOLS} />
    </div>
  );
}
