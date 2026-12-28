import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import localFont from "next/font/local";
import { LEGAL } from "@/lib/legal";
import { ROSTRA_URL, INDEXABLE, SITE_NAME, SITE_URL, TAGLINE } from "@/lib/site";
import { Logo } from "@/components/Logo";
import { FROM_PRICE } from "@/lib/products";
import { CITIES } from "@/lib/taxonomy";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { Tracker } from "@/components/Tracker";
import { SiteMotion } from "@/components/SiteMotion";
import "./globals.css";

// Fonts are bundled with the site (src/fonts) rather than fetched from Google at build time.
// Red Hat Display (variable weight) is used for both headings and body text, so one small file covers the whole site.
const redHat = localFont({ variable: "--font-red-hat", display: "swap", src: "../fonts/red-hat-display-latin-wght-normal.woff2", weight: "300 900" });

/**
 * Cities linked from the foot of every page. Search Console, 25 Dec 2026: 137 of our 270 town pages had never been shown,
 * among them Leeds, Bristol and Glasgow, which Google said it had not even heard of. A link from every page it does
 * visit is the clearest hint that these matter. The list mixes the biggest cities with big towns still missing.
 */
const FOOTER_CITIES = "aberdeen belfast birmingham bradford bristol cardiff derby edinburgh glasgow gloucester hull leeds leicester liverpool london luton manchester middlesbrough newcastle newport nottingham peterborough plymouth portsmouth sheffield southampton stockport stoke-on-trent sunderland swansea swindon wakefield warrington watford wolverhampton york"
  .split(" ")
  .flatMap((slug) => CITIES.find((c) => c.slug === slug) ?? []);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: UK personal trainer directory`, template: `%s | ${SITE_NAME}` },
  description:
    "Find independent personal trainers, Pilates instructors and small studios near you, or online, across the UK. Compare specialisms, then contact them directly.",
  applicationName: SITE_NAME,
  // Lets Google show big photo previews (Discover, image results) and full-length snippets.
  robots: INDEXABLE
    ? { googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
    : { index: false, follow: false },
  openGraph: {
    siteName: SITE_NAME,
    title: `${SITE_NAME}: ${TAGLINE}`,
    description: "Find independent personal trainers, Pilates instructors and small studios near you, or online.",
    locale: "en_GB",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: `${SITE_NAME}: ${TAGLINE}` },
  // Proves to Pinterest that the LocalPT business account owns this site (gives pin attribution and analytics).
  verification: {
    other: {
      "p:domain_verify": "4545e5b43acaa4ddf085dd8e65fe285a",
      "trustpilot-one-time-domain-verification-id": "c5b2f5f6-b86f-48ec-98a2-5bee9e554179",
    },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body className={`${redHat.variable} antialiased min-h-screen flex flex-col`}>
        <a href="#main" className="sr-only z-50 bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
        {/* A slim line above the main nav, on every screen size, for trainers rather than clients. Scrolls away. */}
        <div className="border-b border-line bg-soft text-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-end gap-2 px-4 py-1.5">
            <Link href="/for-trainers" className="-my-2 mr-3 inline-block py-2 text-muted hover:text-ink">Trainer tools<span className="hidden min-[400px]:inline"> and guides</span></Link>
            <Link href="/register" className="-my-2 inline-flex items-center gap-1 py-2 font-bold text-ink hover:text-accent">
              Register as a trainer <Arrow className="h-3 w-3" />
            </Link>
          </div>
        </div>
        <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
          <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
            <Link href="/" aria-label="Home"><Logo /></Link>
            {/* Fits a 320px-wide phone: tighter gaps, a short "Search" button label on phones, and Articles from
                350px up. Links get extra invisible padding (py-3 -my-3) so they're comfortable to tap. */}
            <div data-glide className="relative flex items-center gap-2 text-sm font-medium min-[385px]:gap-3.5 sm:gap-6">
              <Link href="/online" className="-my-3 py-3 text-muted hover:text-ink">Online</Link>
              <Link href="/locations" className="-my-3 hidden py-3 text-muted hover:text-ink sm:inline">Locations</Link>
              <Link href="/specialisms" className="-my-3 hidden py-3 text-muted hover:text-ink md:inline">Specialisms</Link>
              <Link href="/articles" className="-my-3 hidden py-3 text-muted hover:text-ink min-[350px]:inline">Articles</Link>
              <Link href="/races" className="-my-3 hidden py-3 text-muted hover:text-ink lg:inline">Races</Link>
              <Link href="/shop" className="-my-3 py-3 text-muted hover:text-ink">Plans <span className="ml-1 hidden text-xs font-semibold text-accent sm:inline">from {FROM_PRICE}</span></Link>
              <Link href="/trainers" className="btn whitespace-nowrap py-1 text-sm">
                <span className="sm:hidden">Search</span>
                <span className="hidden sm:inline">Find a trainer</span>
              </Link>
            </div>
          </nav>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <footer className="border-t border-paper/10 bg-ink text-paper">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <Logo light />
              <p className="mt-3 max-w-sm text-sm text-paper/60">
                {TAGLINE} A UK personal trainer directory of self-employed PTs, Pilates instructors and small studios, here to help independent trainers get found.
              </p>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p className="eyebrow text-paper/50">Find</p>
              <Link href="/trainers" className="text-paper/70 hover:text-paper">Search trainers</Link>
              <Link href="/locations" className="text-paper/70 hover:text-paper">By location</Link>
              <Link href="/specialisms" className="text-paper/70 hover:text-paper">By specialism</Link>
              <Link href="/personal-training-studios" className="text-paper/70 hover:text-paper">Personal training studios</Link>
              <Link href="/online" className="text-paper/70 hover:text-paper">Online coaching</Link>
              <Link href="/shop" className="text-paper/70 hover:text-paper">Training plans</Link>
              <Link href="/races" className="text-paper/70 hover:text-paper">UK running races</Link>
              <Link href="/races/this-weekend" className="text-paper/70 hover:text-paper">Races this weekend</Link>
              <Link href="/parkruns" className="text-paper/70 hover:text-paper">Parkrun finder</Link>
              <Link href="/hyrox" className="text-paper/70 hover:text-paper">HYROX UK</Link>
              <Link href="/new-years-day-parkruns" className="text-paper/70 hover:text-paper">New Year’s Day parkruns</Link>
              <Link href="/new-years-day-races" className="text-paper/70 hover:text-paper">New Year’s Day races</Link>
              <Link href="/january-fitness" className="text-paper/70 hover:text-paper">January fitness near you</Link>
              <Link href="/articles" className="text-paper/70 hover:text-paper">Articles</Link>
              <Link href="/match" className="text-paper/70 hover:text-paper">Find your training match</Link>
              <Link href="/tools" className="text-paper/70 hover:text-paper">Free tools</Link>
              <Link href="/fitness-map" className="text-paper/70 hover:text-paper">UK fitness map</Link>
              <Link href="/data/fitness-workers" className="text-paper/70 hover:text-paper">Fitness data for press</Link>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p className="eyebrow text-paper/50">For trainers</p>
              <Link href="/register" className="text-paper/70 hover:text-paper">Register as a trainer</Link>
              <Link href="/for-trainers" className="text-paper/70 hover:text-paper">Tools and guides for PTs</Link>
              <Link href="/tools/personal-trainer-rate-calculator" className="text-paper/70 hover:text-paper">PT rate calculator</Link>
              <Link href="/tools/local-trainer-market" className="text-paper/70 hover:text-paper">Trainers in your area</Link>
              <Link href="/articles/how-to-get-personal-training-clients" className="text-paper/70 hover:text-paper">How to get PT clients</Link>
              <Link href="/articles/how-to-get-found-on-google-as-a-personal-trainer" className="text-paper/70 hover:text-paper">Get found on Google</Link>
              <Link href="/articles/self-employed-personal-trainer-tax-uk" className="text-paper/70 hover:text-paper">Self-employed PT tax guide</Link>
              <Link href="/articles/how-to-become-a-personal-trainer" className="text-paper/70 hover:text-paper">How to become a PT</Link>
              <a href={ROSTRA_URL} className="text-paper/70 hover:text-paper">Run your business with Rostra</a>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p className="eyebrow text-paper/50">Us and your data</p>
              <Link href="/about" className="text-paper/70 hover:text-paper">About {SITE_NAME}</Link>
              <Link href="/how-we-list" className="text-paper/70 hover:text-paper">How we check listings</Link>
              <Link href="/remove" className="text-paper/70 hover:text-paper">Remove or correct a listing</Link>
              <Link href="/privacy" className="text-paper/70 hover:text-paper">Privacy</Link>
              <Link href="/shop/terms" className="text-paper/70 hover:text-paper">Shop terms</Link>
              <Link href="/profile-terms" className="text-paper/70 hover:text-paper">Profile terms</Link>
            </div>
          </div>
          <nav aria-label="Personal trainers by city" className="mx-auto max-w-7xl px-4 pb-10 text-sm">
            <p className="eyebrow text-paper/50">Personal trainers by city</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {FOOTER_CITIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/locations/${c.slug}`} prefetch={false} className="text-paper/70 hover:text-paper">{c.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="border-t border-paper/10 px-4 py-4 text-center text-xs text-paper/70">
            © {new Date().getFullYear()} {SITE_NAME}, a trading name of {LEGAL.entity}
          </p>
        </footer>
        <Tracker />
        <SiteMotion />
        <SiteAnalytics />
      </body>
    </html>
  );
}
