import "server-only";
import { getAdminDb } from "./admin-db";
import { CITIES } from "./taxonomy";

export const OUTREACH_STATUSES = ["Not contacted", "Messaged", "Replied", "Interested", "Signed up", "Not interested", "Do not contact"];

export type Dashboard = {
  pageviews: number;
  visitors: number;
  profile_views: number;
  contacts: number;
  daily: { day: string; pageviews: number; visitors: number; excluded?: number }[];
  /** Missing until the traffic SQL has been run in Supabase. */
  split?: { real: number; internal: number; bot: number; real_visitors: number; real_contacts: number; excluded_contacts: number };
  reasons?: { reason: string; traffic: string; views: number }[];
  top_pages: { path: string; views: number; visitors: number }[];
  referrers: { source: string; views: number }[];
  countries: { country: string; views: number }[];
  devices: { device: string; views: number }[];
  trainer_stats: { trainer_id: string; views: number; contacts: number }[];
};

export type AdminTrainer = {
  id: string;
  slug: string;
  name: string;
  business_name: string | null;
  city: string | null;
  county: string;
  postcode_district: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  instagram: string | null;
  status: string;
  online: boolean;
  is_sample: boolean;
  claimed: boolean;
  styles: string[];
  views: number;
  contacts: number;
  outreach_status: string;
  notes: string;
  last_contacted: string | null;
};

export type Lead = {
  id: number;
  list_city: string;
  name: string;
  area: string | null;
  area_confirmed: string | null;
  specialism: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  website: string | null;
  contact_route: string | null;
  status: string;
  notes: string | null;
  last_contacted: string | null;
};

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/\(.*?\)/g, "").replace(/[^a-z]+/g, " ").trim();
const COUNTY = new Map(CITIES.map((c) => [norm(c.name), c.county]));

/** Supabase returns at most 1,000 rows per request, so page through. */
async function all<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return out;
  }
}

/** Like all(), but asks for every page at once when we know roughly how many rows there are. Much faster for the
 *  8,000+ trainers than fetching nine pages one after another. The query must have a stable order. */
async function allAtOnce<T>(total: number, build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const pages = Math.max(1, Math.ceil(total / 1000));
  const results = await Promise.all(Array.from({ length: pages }, (_, i) => build(i * 1000, i * 1000 + 999)));
  const out: T[] = [];
  for (const { data, error } of results) {
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
  }
  // Rows added since the count: pick up anything past the last page the slow way.
  if (results.at(-1)?.data?.length === 1000) {
    for (let from = pages * 1000; ; from += 1000) {
      const { data, error } = await build(from, from + 999);
      if (error) throw new Error(error.message);
      out.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
  }
  return out;
}

export type TrafficView = "real" | "excluded" | "all";

export async function loadDashboard(days: number, traffic: TrafficView = "real"): Promise<Dashboard> {
  const db = getAdminDb()!;
  const { data, error } = await db.rpc("admin_dashboard", { p_days: days, p_traffic: traffic });
  if (!error) return data as Dashboard;
  // Before the traffic SQL is run, only the old one-argument version exists.
  const old = await db.rpc("admin_dashboard", { p_days: days });
  if (old.error) throw new Error(error.message);
  return old.data as Dashboard;
}

type TrainerRow = {
  id: string; slug: string; name: string; business_name: string | null; city: string | null; region: string | null;
  postcode_district: string | null; website: string | null; email: string | null; phone: string | null; instagram: string | null;
  status: string; online: boolean; is_sample: boolean; claimed_by: string | null; trainer_styles: { style_slug: string }[];
};
type OutreachRow = { trainer_id: string; status: string; notes: string | null; last_contacted: string | null };

/** The admin trainer list. Pass ids to load just those trainers (the Traffic tab only needs its top 10s). */
export async function loadTrainers(stats: Dashboard["trainer_stats"], ids?: string[]): Promise<AdminTrainer[]> {
  const db = getAdminDb()!;
  const cols = "id, slug, name, business_name, city, region, postcode_district, website, email, phone, instagram, status, online, is_sample, claimed_by, trainer_styles(style_slug)";
  if (ids && ids.length === 0) return [];
  const [rows, outreach] = ids
    ? await Promise.all([
        all<TrainerRow>((a, b) => db.from("trainers").select(cols).in("id", ids).order("name").order("id").range(a, b)),
        all<OutreachRow>((a, b) => db.from("trainer_outreach").select("trainer_id, status, notes, last_contacted").in("trainer_id", ids).range(a, b)),
      ])
    : await (async () => {
        const [t, o] = await Promise.all([
          db.from("trainers").select("id", { count: "exact", head: true }),
          db.from("trainer_outreach").select("trainer_id", { count: "exact", head: true }),
        ]);
        return Promise.all([
          allAtOnce<TrainerRow>(t.count ?? 0, (a, b) => db.from("trainers").select(cols).order("name").order("id").range(a, b)),
          allAtOnce<OutreachRow>(o.count ?? 0, (a, b) => db.from("trainer_outreach").select("trainer_id, status, notes, last_contacted").order("trainer_id").range(a, b)),
        ]);
      })();
  const s = new Map(stats.map((x) => [x.trainer_id, x]));
  const o = new Map(outreach.map((x) => [x.trainer_id, x]));
  return rows.map((t) => ({
    id: t.id, slug: t.slug, name: t.name, business_name: t.business_name, city: t.city,
    county: (t.city && COUNTY.get(norm(t.city))) || t.region || "",
    postcode_district: t.postcode_district, website: t.website, email: t.email, phone: t.phone, instagram: t.instagram,
    status: t.status, online: t.online, is_sample: t.is_sample, claimed: t.claimed_by != null,
    styles: (t.trainer_styles ?? []).map((x) => x.style_slug),
    views: Number(s.get(t.id)?.views ?? 0), contacts: Number(s.get(t.id)?.contacts ?? 0),
    outreach_status: o.get(t.id)?.status ?? "Not contacted", notes: o.get(t.id)?.notes ?? "", last_contacted: o.get(t.id)?.last_contacted ?? null,
  }));
}

export async function loadLeads(): Promise<Lead[]> {
  const db = getAdminDb()!;
  return all<Lead>((a, b) =>
    db.from("outreach_leads")
      .select("id, list_city, name, area, area_confirmed, specialism, facebook_url, instagram_url, website, contact_route, status, notes, last_contacted")
      .order("list_city").order("id").range(a, b));
}

export type ListingRequest = { id: string; kind: string; requester_name: string | null; requester_email: string; message: string | null; status: string; created_at: string; trainers: { name: string; slug: string } | null };
export type Enquiry = { id: string; name: string; email: string; goal: string | null; message: string | null; created_at: string; trainers: { name: string; slug: string } | null };

export type AdminReview = { id: string; author_name: string; author_email: string | null; rating: number; body: string | null; status: "pending" | "published" | "rejected"; created_at: string; trainers: { name: string; slug: string } | null };

/** Visitor reviews for /admin > Reviews: everything waiting, plus the latest 100 already decided. */
export async function loadReviews(): Promise<{ pending: AdminReview[]; decided: AdminReview[] }> {
  const db = getAdminDb()!;
  const cols = "id, author_name, author_email, rating, body, status, created_at, trainers(name, slug)";
  const [p, d] = await Promise.all([
    db.from("reviews").select(cols).eq("status", "pending").order("created_at", { ascending: true }).limit(500),
    db.from("reviews").select(cols).neq("status", "pending").order("created_at", { ascending: false }).limit(100),
  ]);
  return { pending: (p.data ?? []) as unknown as AdminReview[], decided: (d.data ?? []) as unknown as AdminReview[] };
}

export type Signup = { id: string; email: string; plan_slug: string; marketing_ok: boolean; created_at: string; unsubscribed_at: string | null };

export async function loadInbox(): Promise<{ requests: ListingRequest[]; enquiries: Enquiry[]; pendingReviews: number; signups: Signup[] }> {
  const db = getAdminDb()!;
  const [r, e, p, s] = await Promise.all([
    db.from("listing_requests").select("id, kind, requester_name, requester_email, message, status, created_at, trainers(name, slug)").order("created_at", { ascending: false }).limit(200),
    db.from("enquiries").select("id, name, email, goal, message, created_at, trainers(name, slug)").order("created_at", { ascending: false }).limit(100),
    db.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("email_signups").select("id, email, plan_slug, marketing_ok, created_at, unsubscribed_at").order("created_at", { ascending: false }).limit(500),
  ]);
  return {
    requests: (r.data ?? []) as unknown as ListingRequest[],
    enquiries: (e.data ?? []) as unknown as Enquiry[],
    pendingReviews: p.count ?? 0,
    signups: (s.data ?? []) as Signup[],
  };
}

/** AI assistants that send visitors, by the site their links open from. */
export const AI_HOSTS: Record<string, string> = {
  "chatgpt.com": "ChatGPT",
  "chat.openai.com": "ChatGPT",
  "perplexity.ai": "Perplexity",
  "gemini.google.com": "Gemini",
  "copilot.microsoft.com": "Copilot",
  "claude.ai": "Claude",
};

export type AiWeek = { week: string; total: number; sources: string; topPages: string };

/** Real visits from AI assistants, week by week (Monday to Sunday), newest first, with the pages they opened most. */
export async function loadAiWeeks(weeks = 8): Promise<AiWeek[]> {
  const db = getAdminDb();
  if (!db) return [];
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - ((since.getUTCDay() + 6) % 7) - 7 * (weeks - 1));
  const rows = await all<{ created_at: string; path: string; referrer_host: string }>((from, to) =>
    db
      .from("analytics_events")
      .select("created_at, path, referrer_host")
      .eq("kind", "pageview")
      .eq("traffic", "real")
      .in("referrer_host", Object.keys(AI_HOSTS))
      .gte("created_at", since.toISOString())
      .order("created_at")
      .range(from, to),
  );
  const rank = (xs: string[]) => {
    const n = new Map<string, number>();
    for (const x of xs) n.set(x, (n.get(x) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`);
  };
  return Array.from({ length: weeks }, (_, i) => {
    const start = new Date(since.getTime() + (weeks - 1 - i) * 7 * 86_400_000);
    const end = new Date(start.getTime() + 7 * 86_400_000);
    const mine = rows.filter((r) => new Date(r.created_at) >= start && new Date(r.created_at) < end);
    return {
      week: start.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
      total: mine.length,
      sources: rank(mine.map((r) => AI_HOSTS[r.referrer_host])).join(", "),
      topPages: rank(mine.map((r) => r.path)).slice(0, 3).join(", "),
    };
  });
}
