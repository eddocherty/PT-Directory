import type { Metadata } from "next";
import { BRAND } from "@/brand";
import { PaidLayout } from "@/components/paid/PaidLayout";
import { CONTACT_EMAIL } from "@/lib/site";
import { CITIES } from "@/lib/taxonomy";
import {
  EXAMPLE_PAID,
  EXAMPLE_PATH,
  EXAMPLE_PHOTO_CREDIT,
  EXAMPLE_PHOTOS,
  EXAMPLE_TOWN,
  EXAMPLE_TRAINER,
  EXAMPLE_VIDEO_POSTER,
} from "@/lib/example-profile";

/**
 * The example paid profile ed texts to trainers: "this is what your page could look like".
 * A made-up trainer, labelled as an example top and bottom. Not in the database, so it never appears in search,
 * town pages, counts or the sitemap; kept out of Google; and its enquiry form sends nothing.
 */
export const metadata: Metadata = {
  title: `Example profile: what your ${BRAND.name} page could look like`,
  description: `An example of a full ${BRAND.name} trainer profile, with photos, video, prices, client reviews and an enquiry form.`,
  robots: { index: false, follow: false },
  alternates: { canonical: EXAMPLE_PATH },
};

const EXPERIENCE_BASE_YEAR = 2026;

// Re-check hourly, so the "Fitness around Bristol" map list recovers quickly if it ever fails to load.
export const revalidate = 3600;

export default function ExampleProfilePage() {
  const t = EXAMPLE_TRAINER;
  const town = CITIES.find((c) => c.slug === EXAMPLE_TOWN);
  const first = t.name.split(" ")[0];
  const mail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`A ${BRAND.name} page like the example`)}`;

  return (
    <>
      <div className="border-b border-ink bg-accent text-paper">
        <p className="mx-auto max-w-7xl px-4 py-3 text-sm sm:text-base">
          <strong className="mr-2 bg-paper px-1.5 py-0.5 text-xs font-bold uppercase tracking-[0.14em] text-accent">Example profile</strong>
          This is what your {BRAND.name} page could look like. {first} isn’t a real trainer.
        </p>
      </div>

      <PaidLayout
        t={t}
        paid={EXAMPLE_PAID}
        town={town}
        first={first}
        crumbs={[{ name: "Example profile", href: EXAMPLE_PATH }]}
        nameClass="text-4xl min-[400px]:text-5xl sm:text-6xl"
        sinceYear={t.years_experience != null ? EXPERIENCE_BASE_YEAR - t.years_experience : null}
        links={[]}
        demo={{ videoPoster: EXAMPLE_VIDEO_POSTER }}
        reading={
          <section id="get-yours" className="scroll-mt-24 border-t-4 border-accent bg-soft">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div>
                <p className="eyebrow text-accent">Example profile</p>
                <h2 className="display mt-2 text-4xl sm:text-5xl">Want a page like this?</h2>
                <p className="mt-4 max-w-xl text-lg leading-relaxed">
                  We build it for you. Send us your photos, videos, prices and reviews, and we put them together and keep them up to date. No login, nothing to learn.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
                  <a href={mail} className="btn">Email {BRAND.name}</a>
                  <span className="text-sm text-muted">{CONTACT_EMAIL}</span>
                </div>
              </div>
              <ul className="self-start border-t border-line text-sm">
                {[
                  "Your photos and videos",
                  "Your prices, sessions and packages",
                  "Your clients’ reviews, word for word",
                  "An enquiry form that comes to your inbox",
                  "No other trainers or adverts on your page",
                ].map((x) => (
                  <li key={x} className="flex items-baseline gap-3 border-b border-line py-3 font-semibold">
                    <span aria-hidden className="text-accent">/</span>{x}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mx-auto max-w-7xl px-4 pb-8 text-xs text-muted">
              {t.name} is made up to show the layout. Photos by{" "}
              <a href={EXAMPLE_PHOTO_CREDIT.profile} className="underline hover:text-ink" target="_blank" rel="noopener">{EXAMPLE_PHOTO_CREDIT.name}</a>{" "}
              on{" "}
              <a href={EXAMPLE_PHOTOS[0].source} className="underline hover:text-ink" target="_blank" rel="noopener">Unsplash</a>
              ; the people in them are models, not {BRAND.name} trainers. Reviews and prices are examples.
            </p>
          </section>
        }
      />

      <div className="sticky bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <span className="min-w-0 truncate text-xs font-bold uppercase tracking-[0.14em] text-accent">Example profile</span>
        <a href="#get-yours" className="btn ml-auto">Get a page like this</a>
      </div>
    </>
  );
}
