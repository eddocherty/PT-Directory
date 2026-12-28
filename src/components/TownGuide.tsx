import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { milesBetween } from "@/lib/geocode";
import { PARKRUN_RADIUS, parkrunUrl, type NearbyParkruns } from "@/lib/parkrun";
import { festiveFor, festiveOver } from "@/lib/festive-parkruns";
import { RACE_RADIUS, racesNear, townRacesIndexable } from "@/lib/races";
import { RaceRows } from "./RaceList";
import { countySlug, linkableTopics, liveTopics, type TownStats } from "@/lib/stats";
import { SPORTS, type City } from "@/lib/taxonomy";
import { spotFaqs, spotsFor } from "@/lib/train-spots";
import { TrainSpots } from "./TrainSpots";
import { TOWN_RADIUS, lowerFirst } from "@/lib/topics";

/**
 * The local part of a town page: what our own listings say about training in this town, the free parkruns
 * nearby, and plain answers to the questions people search for. Every number comes from the listings or from
 * parkrun's public event list, so each town's page says something no other town's page says.
 */

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const miles = (m: number) => (m < 1 ? "under a mile" : `${Math.round(m)} ${Math.round(m) === 1 ? "mile" : "miles"}`);
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

export type Row = { label: React.ReactNode; value: React.ReactNode; href?: string };

export function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="mt-4 border-t border-line">
      {rows.map((r, i) => {
        const inner = (
          <>
            <span className="min-w-0">{r.label}</span>
            <span className="shrink-0 tabular-nums text-muted">{r.value}</span>
          </>
        );
        const cls = "flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm";
        return (
          <li key={i}>
            {r.href ? (
              r.href.startsWith("http") ? (
                <a href={r.href} rel="noopener" target="_blank" className={`${cls} font-medium hover:border-accent hover:text-accent`}>{inner}</a>
              ) : (
                <Link href={r.href} className={`${cls} font-medium hover:border-accent hover:text-accent`}>{inner}</Link>
              )
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function TownGuide({ city, s, parkruns, nearby }: { city: City; s: TownStats; parkruns: NearbyParkruns | null; nearby: City[] }) {
  if (!s.total) return null;
  const town = city.name;
  const base = `/locations/${city.slug}`;
  const topics = liveTopics(s);
  const linked = new Set(linkableTopics(s).map((t) => t.topic.slug));
  const has = (slug: string) => linked.has(slug);
  const districts = Object.entries(s.districts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en", { numeric: true }))
    .slice(0, 12)
    .map(([d]) => d)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const sports = SPORTS.map((x) => ({ ...x, n: s.sports[x.slug] ?? 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
    .slice(0, 5);
  // Villages and suburbs the trainers say they are based in, so the page answers "personal trainer <village>" too.
  const places = Object.entries(s.places ?? {})
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 15)
    .map(([p]) => p)
    .sort((a, b) => a.localeCompare(b));
  const bootcamps = s.topics.bootcamp ?? 0;
  const runners = s.topics.running ?? 0;

  const glance: Row[] = [
    { label: `Independent trainers within ${TOWN_RADIUS} miles`, value: s.near },
    ...(s.extras.length ? [{ label: `Based further out, with ${town} the nearest town`, value: s.extras.length }] : []),
    ...(s.own ? [{ label: `Based closer to ${town} than any other town we list`, value: s.own }] : []),
    ...(s.homeVisits ? [{ label: "Will train you at home", value: s.homeVisits, href: has("home-visits") ? `${base}/home-visits` : undefined }] : []),
    ...(s.online ? [{ label: "Also coach online", value: s.online }] : []),
    ...(bootcamps ? [{ label: "Run outdoor bootcamps or small groups", value: bootcamps, href: has("bootcamp") ? `${base}/bootcamp` : undefined }] : []),
    ...(runners ? [{ label: "Coach running", value: runners, href: has("running") ? `${base}/running` : undefined }] : []),
  ];

  const races = racesNear(city).slice(0, 4);

  // Until New Year's Day, say which nearby parkruns are on for Christmas Day and New Year's Day.
  const festive = !festiveOver();
  const festiveLabel = (slug: string) => {
    const f = festive ? festiveFor(slug) : undefined;
    if (!f) return null;
    return <span className="text-xs font-semibold text-accent"> · on {f.christmas && f.newYear ? "25 Dec and 1 Jan" : f.christmas ? "25 Dec" : "1 Jan"}</span>;
  };
  const runs: Row[] =
    parkruns?.closest.map((x) => ({ label: <>{x.event.name}{festiveLabel(x.event.slug)}</>, value: miles(x.miles), href: parkrunUrl(x.event) })) ?? [];
  const festiveNear = festive && runs.length > 0 && parkruns!.closest.some((x) => festiveFor(x.event.slug));

  // Questions people search for, answered only from what is listed.
  const faqs: { q: string; a: React.ReactNode; text: string }[] = [];
  {
    const where = districts.length ? `, in postcodes including ${list(districts.slice(0, 6))}` : "";
    const further = s.extras.length ? ` Another ${plural(s.extras.length, "trainer is", "trainers are")} based further out, with ${town} as the nearest town we cover.` : "";
    const text = `We list ${plural(s.near, "independent personal trainer")} within ${TOWN_RADIUS} miles of ${town}.${s.own ? ` ${s.own === s.total ? (s.own === 1 ? "They are" : `All ${s.own} are`) : `${s.own} of the ${s.total} ${s.own === 1 ? "is" : "are"}`} based closer to ${town} than to any other town we cover${where}.` : ""}${further} They are self-employed trainers, small studios and instructors, and you contact each one directly.`;
    faqs.push({ q: `How many personal trainers are there in ${town}?`, a: text, text });
  }
  {
    const narrow = [
      ...(topics.length ? ["specialism"] : []),
      ...(s.homeVisits ? ["home visits"] : []),
      ...(s.online ? ["online coaching"] : []),
    ];
    const text = `Start with the PTs closest to you: the list above runs nearest first, across all ${s.total} trainers we list for ${town}.${narrow.length ? ` Narrow it by ${list(narrow)}, then` : " Then"} message two or three and ask about qualifications, insurance and what a first session involves. Pick the one whose answers fit how you want to train.`;
    faqs.push({
      q: `How do I find a good PT in ${town}?`,
      a: (
        <>
          {text}{" "}
          <Link href="/articles/how-to-find-a-personal-trainer" className="underline decoration-line underline-offset-2 hover:text-accent">How to find a personal trainer</Link>.
        </>
      ),
      text,
    });
  }
  if (places.length) {
    const text = `As well as ${town} itself, trainers listed here are based in ${list(places)}. Many travel to clients or train outdoors, so check each listing for where they work.`;
    faqs.push({ q: `Which areas around ${town} do the trainers cover?`, a: text, text });
  }
  if (topics.length) {
    const top = topics.filter((t) => t.topic.kind !== "home" && t.topic.kind !== "gender").slice(0, 5);
    const text = `The most common specialisms among trainers near ${town} are ${list(top.map((t) => `${lowerFirst(t.topic.name)} (${t.count})`))}.`;
    faqs.push({
      q: `What do personal trainers in ${town} specialise in?`,
      a: (
        <>
          The most common specialisms among trainers near {town} are{" "}
          {top.map((t, i) => (
            <span key={t.topic.slug}>
              {i > 0 && (i === top.length - 1 ? " and " : ", ")}
              {has(t.topic.slug) ? <Link href={`${base}/${t.topic.slug}`} className="underline decoration-line underline-offset-2 hover:text-accent">{lowerFirst(t.topic.name)}</Link> : lowerFirst(t.topic.name)} ({t.count})
            </span>
          ))}
          .
        </>
      ),
      text,
    });
  }
  {
    const text = s.homeVisits
      ? `Yes. ${plural(s.homeVisits, "trainer")} near ${town} ${s.homeVisits === 1 ? "says they" : "say they"} will come to you, at home or somewhere nearby.`
      : `None of the trainers we list near ${town} say they do home visits yet.${s.online ? ` ${plural(s.online, "trainer")} near ${town} also ${s.online === 1 ? "coaches" : "coach"} online, which works from home.` : ""}`;
    faqs.push({
      q: `Can a personal trainer come to my home in ${town}?`,
      a: s.homeVisits && has("home-visits") ? <>{text} <Link href={`${base}/home-visits`} className="underline decoration-line underline-offset-2 hover:text-accent">See mobile trainers near {town}</Link>.</> : text,
      text,
    });
  }
  if (parkruns && (parkruns.total || parkruns.nearest)) {
    const p = parkruns;
    const first = p.closest[0];
    const runText = p.total > 1
      ? `${p.total} free parkruns start within ${PARKRUN_RADIUS} miles of ${town}, the closest being ${first.event.name} (${miles(first.miles)} from the centre).`
      : p.total === 1
        ? `${first.event.name} is the only parkrun within ${PARKRUN_RADIUS} miles of ${town}, ${miles(first.miles)} from the centre.`
      : `The nearest parkrun to ${town} is ${p.nearest!.event.name}, about ${miles(p.nearest!.miles)} away.`;
    const groups = bootcamps ? ` ${plural(bootcamps, "trainer")} near ${town} ${bootcamps === 1 ? "runs" : "run"} outdoor bootcamps or small-group sessions${runners ? `, and ${runners} ${runners === 1 ? "coaches" : "coach"} running` : ""}.` : runners ? ` ${plural(runners, "trainer")} near ${town} ${runners === 1 ? "coaches" : "coach"} running.` : "";
    const text = `${runText}${groups}`;
    faqs.push({ q: `Where can I train outdoors near ${town}?`, a: text, text });
  }
  const spots = spotsFor(city.slug);
  if (spots) for (const f of spotFaqs(town, spots)) faqs.push({ q: f.q, a: f.a, text: f.a });
  if (s.online) {
    const text = `Yes. ${plural(s.online, "trainer")} near ${town} also ${s.online === 1 ? "coaches" : "coach"} online, so you can start from home and meet in person later.`;
    faqs.push({ q: `Can I train online with a trainer from ${town}?`, a: <>{text} <Link href="/online" className="underline decoration-line underline-offset-2 hover:text-accent">Browse UK online coaches</Link>.</>, text });
  }
  {
    const text = `Not quite. A fitness instructor (Level 2) can supervise you in a gym and lead classes, while a personal trainer (Level 3) is qualified to write a programme for you and coach you one to one. Neither title is protected by law in the UK, so ask any trainer or instructor in ${town} what qualifications and insurance they hold.`;
    faqs.push({
      q: `Is a personal trainer the same as a fitness instructor?`,
      a: (
        <>
          {text}{" "}
          <Link href="/articles/personal-trainer-pt-private-trainer-names" className="underline decoration-line underline-offset-2 hover:text-accent">PT, coach, instructor: the names explained</Link>, and{" "}
          <Link href="/articles/how-to-check-a-personal-trainer-is-qualified" className="underline decoration-line underline-offset-2 hover:text-accent">how to check a trainer is qualified</Link>.
        </>
      ),
      text,
    });
  }
  {
    const text = `Ask what qualifications and insurance they hold, what a first session involves, how often they suggest you train, and where sessions happen. Most trainers near ${town} are happy to answer before you book.`;
    faqs.push({
      q: `What should I ask a personal trainer in ${town} before booking?`,
      a: (
        <>
          {text}{" "}
          <Link href="/articles/questions-to-ask-a-personal-trainer" className="underline decoration-line underline-offset-2 hover:text-accent">The questions worth asking</Link> and{" "}
          <Link href="/articles/how-often-should-you-see-a-personal-trainer" className="underline decoration-line underline-offset-2 hover:text-accent">how often to see a trainer</Link>.
        </>
      ),
      text,
    });
  }
  if (nearby.length) {
    const close = nearby.slice(0, 4).map((c) => `${c.name} (${miles(milesBetween(city, c))})`);
    const text = `The closest other towns we cover are ${list(close)}. Trainers often travel, so widen the distance above to see them in your results.`;
    faqs.push({ q: `Which towns near ${town} have personal trainers?`, a: text, text });
  }

  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-14">
        {spots && <TrainSpots town={town} data={spots} />}
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-accent">From our listings</p>
            <h2 className="display mt-3 text-2xl">Personal training in {town}</h2>
            <Rows rows={glance} />
            {districts.length > 0 && (
              <p className="mt-4 text-sm text-muted">
                <span className="font-semibold text-ink">Postcodes our {town} trainers list:</span> {districts.join(", ")}
              </p>
            )}
            {places.length > 0 && (
              <p className="mt-2 text-sm text-muted">
                <span className="font-semibold text-ink">Places they’re based:</span> {places.join(", ")}
              </p>
            )}
            {sports.length > 0 && (
              <p className="mt-2 text-sm text-muted">
                <span className="font-semibold text-ink">Sports they coach for:</span> {sports.map((x) => `${x.name} (${x.n})`).join(", ")}
              </p>
            )}
          </div>
          {parkruns && (runs.length > 0 || parkruns.nearest) && (
            <div>
              <p className="eyebrow text-accent">Free every Saturday</p>
              <h2 className="display mt-3 text-2xl">parkruns near {town}</h2>
              <p className="mt-3 max-w-xl text-sm text-muted">
                Free, timed 5k runs and walks in local parks, every Saturday morning, run by volunteers. A good first goal to train for.{" "}
                <Link href="/articles/how-parkrun-changed-saturday-mornings" className="underline decoration-line underline-offset-2 hover:text-accent">How parkrun changed Saturday mornings</Link>.
              </p>
              {runs.length > 0 ? (
                <Rows rows={runs} />
              ) : (
                <Rows rows={[{ label: parkruns.nearest!.event.name, value: miles(parkruns.nearest!.miles), href: parkrunUrl(parkruns.nearest!.event) }]} />
              )}
              <p className="mt-4 text-sm text-muted">
                {parkruns.total > runs.length && <>{plural(parkruns.total, "parkrun")} start within {PARKRUN_RADIUS} miles. </>}
                {parkruns.juniors > 0 && <>{plural(parkruns.juniors, "junior parkrun")} (2k, Sunday mornings, ages 4 to 14) {parkruns.juniors === 1 ? "is" : "are"} also within {PARKRUN_RADIUS} miles. </>}
                Distances are straight-line from the centre of {town}. LocalPT isn’t connected to parkrun.
              </p>
              <p className="mt-2 text-sm">
                <Link href={`/parkruns/${countySlug(city.county)}`} className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">All parkruns in {city.county}</Link>
              </p>
              {festive && (
                <p className="mt-2 text-sm">
                  {festiveNear ? "Marked runs are on for Christmas Day or New Year’s Day. " : null}
                  <Link href="/christmas-parkruns" className="font-semibold underline decoration-line underline-offset-2 hover:text-accent">Every parkrun on Christmas Day and New Year’s Day</Link>
                </p>
              )}
            </div>
          )}
        </div>

        {races.length > 0 && (
          <div className="mt-16 max-w-3xl">
            <p className="eyebrow text-accent">Something to train for</p>
            <h2 className="display mt-3 text-2xl">Races near {town}</h2>
            <p className="mt-3 max-w-xl text-sm text-muted">
              Road and trail races starting within {RACE_RADIUS} miles of {town}, soonest first, each with a countdown and the date to start training.{" "}
              {has("running") ? (
                <Link href={`${base}/running`} className="underline decoration-line underline-offset-2 hover:text-accent">Find a running coach near {town}</Link>
              ) : (
                <Link href="/specialisms/running" className="underline decoration-line underline-offset-2 hover:text-accent">Find a running coach</Link>
              )}{" "}
              or <Link href="/races" className="underline decoration-line underline-offset-2 hover:text-accent">see every UK race we list</Link>.
            </p>
            <RaceRows races={races} from={city} />
            {townRacesIndexable(city) && <Link href={`${base}/races`} className="mt-5 inline-block border-b-4 border-accent pb-1 font-bold hover:text-accent">All races near {town}</Link>}
          </div>
        )}

        {faqs.length > 0 && (
          <div className="mt-16">
            <h2 className="display text-2xl">Questions about personal trainers in {town}</h2>
            <dl className="mt-4 max-w-3xl border-t border-line">
              {faqs.map((f) => (
                <div key={f.q} className="border-b border-line py-4">
                  <dt className="font-semibold">{f.q}</dt>
                  <dd className="mt-1.5 text-muted">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.text } })),
          }}
        />
      )}
    </section>
  );
}
