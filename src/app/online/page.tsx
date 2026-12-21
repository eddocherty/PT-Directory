import type { Metadata } from "next";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { SearchLayout } from "@/components/SearchLayout";
import { parseFilters, type RawParams } from "@/lib/filters";
import { abs, titleYear } from "@/lib/site";
import { ONLINE_MIN, ONLINE_PAGES, onlineCounts, onlineTopics } from "@/lib/online";
import { cachedSearch } from "@/lib/trainers";

/** Shown on the page as well as in the FAQ markup, so the markup only says what visitors can read. */
const FAQS = [
  { q: "Does online personal training work?", a: "It works best for people who will follow a plan between check-ins. You get a programme built for you and someone tracking it, without travelling to sessions. If you need someone beside you to show up, a local trainer may suit you better." },
  { q: "What do I need for online sessions?", a: "A phone, tablet or laptop with a camera, enough floor space to move, and whatever kit the plan uses. Many online plans are written for home with little or no kit; others are for your own gym." },
  { q: "How do online trainers check my form?", a: "In live sessions they watch you on camera. In remote coaching you film your main lifts or exercises and the trainer reviews the videos, usually as part of a weekly check-in." },
  { q: "How do I choose an online coach?", a: "Look for a specialism that matches your goal, check their qualifications and insurance, and ask how often they check in, how you can reach them and what happens if you miss a week." },
];

type Props = { searchParams: Promise<RawParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  return {
    // Search Console, 13-19 Dec 2026: 522 impressions at position 47, no clicks. The title now carries the count and
    // the description says what online coaching is, as the searcher's first question.
    title: `Online personal trainers UK (${titleYear()}): ${(await cachedSearch(parseFilters({ online: "1" }))).total} independent coaches`,
    description: "Compare independent UK personal trainers who coach online: video sessions or a plan with weekly check-ins, for strength, Pilates, running, weight loss and more. Free to browse, contact them direct.",
    alternates: { canonical: "/online" },
    robots: Object.keys(sp).length ? { index: false, follow: true } : undefined,
  };
}

export default async function OnlinePage({ searchParams }: Props) {
  const sp = await searchParams;
  const forced: RawParams = { ...sp, online: "1" };
  const f = parseFilters(forced);
  const [{ trainers, total }, counts] = await Promise.all([cachedSearch(f), onlineCounts()]);
  return (
    <>
      <SearchLayout
        crumbs={[{ name: "Online coaching", href: "/online" }]}
        title="Online personal trainers"
        subtitle={`${total} UK trainers coach online as well as, or instead of, in person. Ask each trainer how they work.`}
        intro={
          <>
            <p>
              Online coaching works in two main ways. Live sessions are a normal session over video: the trainer watches, counts
              and corrects you in real time. Remote coaching is a plan written for you, with the trainer checking your progress,
              videos or app data each week and changing the plan as you go. Many trainers mix the two.
            </p>
            <p>
              It costs you no travel and fits around work and family, and you can pick a coach for their speciality rather than
              their postcode. It suits people who can stick to a plan on their own. If you want someone beside you, every town page
              lists trainers you can meet in person.
            </p>
          </>
        }
        aboutTitle="About online coaching"
        filters={f}
        action="/trainers"
        trainers={trainers}
        total={total}
        params={forced}
        footer={
          <>
          <section className="border-t border-line">
            <div className="mx-auto max-w-7xl px-4 py-12">
              <h2 className="display text-2xl">Questions about online coaching</h2>
              <dl className="mt-4 max-w-3xl border-t border-line">
                {FAQS.map((x) => (
                  <div key={x.q} className="border-b border-line py-4">
                    <dt className="font-semibold">{x.q}</dt>
                    <dd className="mt-1.5 text-muted">{x.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
          <LinkSections>
            <LinkList
              title="Online coaching by specialism"
              items={onlineTopics()
                .filter((t) => (counts[t.slug] ?? 0) >= ONLINE_MIN)
                .map((t) => ({ href: `/online/${t.slug}`, label: ONLINE_PAGES[t.slug].people, count: counts[t.slug] }))}
            />
            <LinkList title="Not sure?" items={[{ href: "/articles/online-vs-in-person-personal-training", label: "Online or in-person personal training?" }]} />
          </LinkSections>
          </>
        }
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
        }}
      />
      <JsonLd data={itemList(trainers.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />
    </>
  );
}
