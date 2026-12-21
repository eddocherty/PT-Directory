import { topicBySlug, topicParam, type Topic } from "./topics";
import { cachedSearch } from "./trainers";
import { parseFilters, type RawParams } from "./filters";

/**
 * Online coaching pages by specialism, /online/<topic> (Dec 2026).
 *
 * Search Console showed /online with 522 impressions at position 47 and no clicks, and its specialism links went to
 * filtered /trainers URLs that are noindexed. People search "online strength coach", "online Pilates classes",
 * "online personal trainer for weight loss", so each of these gets a real page with its own words.
 *
 * Only specialisms listed here get a page, each with an intro written for online coaching (not the in-person intro
 * from the specialism page), and a page only goes into Google with ONLINE_MIN trainers or more.
 */
export const ONLINE_MIN = 10;

type OnlinePage = { people: string; intro: string };

export const ONLINE_PAGES: Record<string, OnlinePage> = {
  strength: {
    people: "Online strength coaches",
    intro:
      "Online strength coaching usually means a programme written for your gym and your kit, with video form checks and a weekly check-in. It suits people who already train and want structure, progress tracking and someone to keep the weights moving up.",
  },
  pilates: {
    people: "Online Pilates classes and instructors",
    intro:
      "Online Pilates runs as live classes over video, on-demand recordings, or one-to-one sessions where the instructor watches and cues you. Mat Pilates needs little more than a mat and some floor space, so it works well at home.",
  },
  running: {
    people: "Online running coaches",
    intro:
      "Most running coaching is done online: a plan built around your race date and your week, reviewed from your watch or app data, with the coach adjusting it as you go. Ask how often they review your runs and how you can reach them.",
  },
  hiit: {
    people: "Online HIIT personal trainers",
    intro:
      "Online HIIT is short, hard interval sessions you can do at home or in a small space, either live with the trainer on video or from a set plan. Ask how they adapt the moves if you have sore knees, a bad back or neighbours downstairs.",
  },
  bodybuilding: {
    people: "Online bodybuilding coaches",
    intro:
      "Online bodybuilding coaching usually pairs a training split with nutrition targets, weekly photos or measurements, and regular check-ins. Some coaches also prepare clients for shows; ask whether they work with beginners as well as competitors.",
  },
  boxing: {
    people: "Online boxing personal trainers",
    intro:
      "Online boxing sessions focus on pad-free work you can do at home: shadow boxing, footwork, bag work if you have one, and conditioning. A trainer watching on video can still correct your stance and guard.",
  },
  yoga: {
    people: "Online yoga teachers",
    intro:
      "Online yoga ranges from live group classes to one-to-one sessions built around your flexibility, an injury or stress. A teacher who can see you on camera can give the same cues they would in a studio.",
  },
  mobility: {
    people: "Online mobility coaches",
    intro:
      "Online mobility coaching gives you short routines to loosen hips, shoulders and backs, often checked over video. It suits desk workers and lifters alike, and it needs very little space or kit.",
  },
  "weight-loss": {
    people: "Online personal trainers for weight loss",
    intro:
      "Online coaching for weight loss usually combines a training plan you can stick to with food habits, step targets and a regular check-in. The check-in is where most of the value is, so ask how often it happens and what it covers.",
  },
  "muscle-gain": {
    people: "Online personal trainers for muscle gain",
    intro:
      "Online coaching for muscle gain means a progressive training plan, enough protein and food to grow, and someone tracking your lifts and measurements. Ask how they adjust the plan when progress stalls.",
  },
  "pre-post-natal": {
    people: "Online pre and postnatal personal trainers",
    intro:
      "Online pre and postnatal coaching lets you train at home around pregnancy or a new baby, with sessions adapted to each stage. Check your GP or midwife is happy for you to exercise, and ask the trainer what pre and postnatal qualification they hold.",
  },
  rehab: {
    people: "Online personal trainers for injury rehab",
    intro:
      "Online rehab training helps you rebuild strength after an injury, usually once a physio has diagnosed it. A good trainer will ask what your physio or GP said and work within it, checking your form on video.",
  },
  "older-adults": {
    people: "Online personal trainers for healthy ageing",
    intro:
      "Online training for older adults focuses on strength, balance and keeping everyday movements easy, at a pace that suits you. Sessions over video mean no travel, and a trainer can still watch and adjust each exercise.",
  },
  confidence: {
    people: "Online personal trainers for beginners",
    intro:
      "Starting online can feel easier than walking into a gym: you train at home, at your own pace, with a trainer guiding each session or checking in each week. Ask what a first week looks like and how they help you build the habit.",
  },
};

export const onlineTopics = (): Topic[] => Object.keys(ONLINE_PAGES).map((s) => topicBySlug(s)).filter((t): t is Topic => !!t);

/** The search behind each online page: online trainers with this specialism, across the UK. */
export function onlineParams(topic: Topic, sp: RawParams = {}): RawParams {
  const [key, value] = topicParam(topic);
  return { ...sp, online: "1", [key]: value };
}

/** How many online trainers list each specialism, for the hub, the sitemap and the index bar. */
export async function onlineCounts(): Promise<Record<string, number>> {
  const rows = await Promise.all(
    onlineTopics().map(async (t) => [t.slug, (await cachedSearch(parseFilters(onlineParams(t)))).total] as const),
  );
  return Object.fromEntries(rows);
}
