import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, itemList } from "@/components/JsonLd";
import { LinkList, LinkSections } from "@/components/LinkList";
import { SearchLayout } from "@/components/SearchLayout";
import { articles } from "@/lib/articles";
import { parseFilters, type RawParams } from "@/lib/filters";
import { ONLINE_MIN, ONLINE_PAGES, onlineCounts, onlineParams, onlineTopics } from "@/lib/online";
import { abs, titleYear } from "@/lib/site";
import { lowerFirst, topicBySlug, topicLower } from "@/lib/topics";
import { cachedSearch } from "@/lib/trainers";

type Props = { params: Promise<{ topic: string }>; searchParams: Promise<RawParams> };

const pageFor = (slug: string) => {
  const topic = topicBySlug(slug);
  const page = ONLINE_PAGES[slug];
  return topic && page ? { topic, page } : null;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const found = pageFor((await params).topic);
  if (!found) return {};
  const [sp, counts] = await Promise.all([searchParams, onlineCounts()]);
  const n = counts[found.topic.slug] ?? 0;
  return {
    title: n >= ONLINE_MIN ? `${found.page.people} (${titleYear()}): ${n} UK coaches who train you online` : `${found.page.people} (${titleYear()})`,
    description: `Compare ${n} independent UK ${lowerFirst(found.page.people.replace(/^Online /, ""))} who coach online. ${found.page.intro.split(". ")[0].replace(/\.?$/, ".")} Free to browse, contact them direct.`,
    alternates: { canonical: `/online/${found.topic.slug}` },
    robots: Object.keys(sp).length || n < ONLINE_MIN ? { index: false, follow: true } : undefined,
  };
}

export default async function OnlineTopicPage({ params, searchParams }: Props) {
  const found = pageFor((await params).topic);
  if (!found) notFound();
  const { topic, page } = found;
  const sp = await searchParams;
  const forced = onlineParams(topic, sp);
  const f = parseFilters(forced);
  const [{ trainers, total }, counts] = await Promise.all([cachedSearch(f), onlineCounts()]);

  return (
    <>
      <SearchLayout
        crumbs={[{ name: "Online coaching", href: "/online" }, { name: topic.name, href: `/online/${topic.slug}` }]}
        title={page.people}
        subtitle={`${total} UK trainers who coach online list ${topicLower(topic.name)} as a specialism. They're independent, so ask each one how their sessions and check-ins work.`}
        intro={<p>{page.intro}</p>}
        aboutTitle="How it works online"
        filters={f}
        action="/trainers"
        trainers={trainers}
        total={total}
        params={forced}
        footer={
          <LinkSections>
            <LinkList
              title="More online coaching"
              items={onlineTopics()
                .filter((t) => t.slug !== topic.slug && (counts[t.slug] ?? 0) >= ONLINE_MIN)
                .map((t) => ({ href: `/online/${t.slug}`, label: ONLINE_PAGES[t.slug].people, count: counts[t.slug] }))}
            />
            <LinkList
              title="In person instead"
              items={[
                { href: `/specialisms/${topic.slug}`, label: `${topic.people} by town` },
                { href: "/locations", label: "All towns and cities" },
              ]}
            />
            <LinkList
              title="Before you book"
              items={articles()
                .filter((g) => g.slug.startsWith("online-vs") || g.slug.startsWith("how-to-check") || g.slug.startsWith("questions"))
                .map((g) => ({ href: `/articles/${g.slug}`, label: g.headline }))}
            />
          </LinkSections>
        }
      />
      <JsonLd data={itemList(trainers.map((t) => ({ url: abs(`/trainers/${t.slug}`), name: t.name })))} />
    </>
  );
}
