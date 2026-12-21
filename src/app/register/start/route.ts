import { getAdminDb } from "@/lib/admin-db";
import { startCheckout } from "@/lib/join";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The "Start your profile" button on /register: the £14.99 online price. A trainer who came from their own listing
// (/register?listing=<slug>) is linked to it straight away; anyone else types their business name and town at
// checkout and ed links the payment to their listing in /admin (or creates one).
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("listing")?.trim().slice(0, 160);
  const db = slug ? getAdminDb() : null;
  const { data } = db
    ? await db.from("trainers").select("id, slug, name").eq("slug", slug!).neq("status", "removed").maybeSingle()
    : { data: null };
  return startCheckout(req, (data as { id: string; slug: string; name: string } | null) ?? null, "online");
}
