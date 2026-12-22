import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/NextUp";
import { Arrow } from "@/components/Arrow";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { articlesIn } from "@/lib/articles";
import { SITE_NAME } from "@/lib/site";
import { ukCounts } from "@/lib/stats";
import { ONLINE_PRICE_LABEL } from "@/lib/stripe";
import { CITIES } from "@/lib/taxonomy";
import { TRAINER_TOOLS } from "@/lib/tools";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: `For personal trainers: free business tools and guides | ${SITE_NAME}` },
  description: "Free help for UK personal trainers: a session price calculator, a check on how many trainers work near you, and plain guides to clients, tax, park licences and Google.",
  alternates: { canonical: "/for-trainers" },
};

export default async function ForTrainers() {
  const uk = await ukCounts().catch(() => ({ total: 0 }));
  const guides = articlesIn("for-trainers");
  return (
    <>
      <section className="border-b border-line bg-soft">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <Breadcrumbs items={[{ name: "For trainers", href: "/for-trainers" }]} className="mb-6" />
          <h1 className="display max-w-4xl text-5xl sm:text-6xl">You do the training. Here’s help with the rest.</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">Free tools and plain-English guides for personal trainers running their own business in the UK. No sign-up.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="display text-3xl sm:text-4xl">Free tools</h2>
        <ul className="mt-6 grid border-t-2 border-ink md:grid-cols-2 md:gap-x-10">
          {TRAINER_TOOLS.map((t) => (
            <li key={t.href} className="border-b border-line">
              <Link href={t.href} className="group flex h-full items-start justify-between gap-6 py-6">
                <span>
                  <span className="display block text-2xl group-hover:text-accent sm:text-3xl">{t.title}</span>
                  <span className="mt-2 block text-muted">{t.text}</span>
                </span>
                <Arrow className="mt-1.5 h-5 w-5 shrink-0 transition group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="find" className="scroll-mt-20 border-y border-line bg-soft">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 lg:grid-cols-2 lg:items-end">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Are you already listed?</h2>
            <p className="mt-3 max-w-xl text-muted">
              {uk.total > 0 && <>We list <span className="font-bold tabular-nums text-ink">{uk.total.toLocaleString("en-GB")}</span> trainers across {CITIES.length} towns and cities, so there’s a good chance. </>}
              Look yourself up and check what clients see. If something’s wrong, there’s a link on your listing to have it corrected or removed.
            </p>
          </div>
          <form action="/trainers" className="flex flex-wrap items-end gap-x-5 gap-y-4">
            <label className="flex min-w-0 flex-1 basis-60 flex-col text-sm text-muted">
              Your name or business name
              <input name="q" type="search" required minLength={3} maxLength={80} autoComplete="organization" className="input mt-1 text-base text-ink" />
            </label>
            <button type="submit" className="btn">Find my listing</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="display text-3xl sm:text-4xl">Guides for trainers</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => <ArticleCard key={g.slug} g={g} />)}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="display text-3xl">Want more on your page?</p>
            <p className="mt-2 max-w-xl text-muted">A full profile adds your photos, video, reviews, prices and an enquiry form, for {ONLINE_PRICE_LABEL} a month with no contract.</p>
          </div>
          <Link href="/register" className="btn shrink-0">See how it works</Link>
        </div>
      </section>
    </>
  );
}
