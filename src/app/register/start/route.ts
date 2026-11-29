import { startCheckout } from "@/lib/join";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The "Start your profile" button on /register: the £14.99 online price. The trainer types their business
// name and town at checkout and ed links the payment to their listing in /admin (or creates one).
export async function GET(req: Request) {
  return startCheckout(req, null, "online");
}
