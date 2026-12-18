import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/brand";
import { CONTACT_EMAIL, TAGLINE } from "@/lib/site";
import { LEGAL } from "@/lib/legal";
import { CITIES } from "@/lib/taxonomy";
import { ukCounts } from "@/lib/stats";

export const metadata: Metadata = {
  title: `About ${BRAND.name}`,
  description: `Who runs ${BRAND.name}, how trainers get listed, and how the site pays its way. A UK directory of independent personal trainers, Pilates instructors and small studios, run from Salisbury.`,
  alternates: { canonical: "/about" },
};

// How the directory works, as plain promises. Each one is already true of the site: keep them that way.
const HOW: { title: string; body: React.ReactNode }[] = [
  { title: "Listings are free", body: "Every trainer is listed free, and free listings stay free for good. Nobody pays to rank higher in search." },
  { title: "Found on their own websites", body: "We list trainers from their own public websites and business listings. We never copy anything from Facebook or Instagram." },
  { title: "No made-up reviews", body: "Reviews are read before they go live. Reviews a trainer sends us are labelled as supplied by the trainer." },
  { title: "Nothing that goes out of date", body: "We don’t guess at prices or offers. A trainer’s prices only appear when they give them to us, with the date." },
  { title: "Trainers stay in control", body: <>Any trainer can ask us to correct or remove their listing, and we do it. <Link href="/remove" className="font-semibold text-ink underline">Request a change</Link>.</> },
  { title: "Checked by hand", body: <>Every listing is checked against the trainer’s own website before it goes live. <Link href="/how-we-list" className="font-semibold text-ink underline">How we find and check listings</Link>.</> },
];

const PAYS: { title: string; body: React.ReactNode }[] = [
  { title: "Full profiles", body: <>Trainers can upgrade to a full page with photos, video and an enquiry form. <Link href="/register" className="font-semibold text-ink underline">See how it works</Link>.</> },
  { title: "Training plans", body: <>Simple PDF plans for people not ready for a trainer yet. <Link href="/shop" className="font-semibold text-ink underline">Visit the shop</Link>.</> },
];

export default async function About() {
  const uk = await ukCounts().catch(() => ({ total: 0 }));
  const firstName = LEGAL.entity?.split(" ")[0] === "Edward" ? "Ed" : LEGAL.entity?.split(" ")[0];
  return (
    <>
      <section className="border-b border-line bg-soft">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="eyebrow text-accent">About {BRAND.name}</p>
          <h1 className="display mt-3 max-w-4xl text-5xl sm:text-6xl">A directory for the trainers who work for themselves.</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            {BRAND.name} lists independent personal trainers, Pilates instructors, small studios and online coaches across the UK,
            so you can find someone local who fits the way you want to train. {TAGLINE}
          </p>
          {uk.total > 0 && (
            <p className="mt-8 flex flex-wrap gap-x-10 gap-y-3 border-t border-ink pt-4">
              <span><span className="display text-4xl tabular-nums">{uk.total.toLocaleString("en-GB")}</span> <span className="text-sm text-muted">trainers listed</span></span>
              <span><span className="display text-4xl tabular-nums">{CITIES.length}</span> <span className="text-sm text-muted">towns and cities</span></span>
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <h2 id="ed" className="display scroll-mt-24 text-3xl sm:text-4xl">Who runs it</h2>
          <div className="border-t border-ink pt-4 text-muted">
            <p>
              {BRAND.name} is run by {LEGAL.entity}{firstName && firstName !== LEGAL.entity ? ` (${firstName})` : ""} from Salisbury, Wiltshire.
              It’s a small, independent business backing other small, independent businesses: the trainers who run their own diaries,
              studios and bootcamps, and who are often the hardest to find.
            </p>
            <p className="mt-4">
              Questions, ideas or a trainer we’ve missed? Email{" "}
              <a className="font-semibold text-ink underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. A real person reads every message.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-soft">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[1fr_2fr]">
          <h2 className="display text-3xl sm:text-4xl">How the directory works</h2>
          <ol className="border-t border-ink">
            {HOW.map((item, i) => (
              <li key={item.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line py-4 sm:grid-cols-[3rem_14rem_1fr]">
                <span className="pt-0.5 text-sm font-bold tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-bold">{item.title}</span>
                <span className="col-start-2 mt-1 text-sm text-muted sm:col-start-3 sm:mt-0">{item.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="display text-3xl sm:text-4xl">How it pays its way</h2>
            <p className="mt-3 text-muted">Two things keep the lights on.</p>
          </div>
          <dl className="border-t border-ink">
            {PAYS.map((p) => (
              <div key={p.title} className="border-b border-line py-4">
                <dt className="font-bold">{p.title}</dt>
                <dd className="mt-1 text-sm text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
          <p className="display text-3xl">{TAGLINE}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link href="/trainers" className="btn text-base">Find a trainer</Link>
            <Link href="/register" className="btn-ghost text-sm">Register as a trainer</Link>
          </div>
        </div>
      </section>
    </>
  );
}
