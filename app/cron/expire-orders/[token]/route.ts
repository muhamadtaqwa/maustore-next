import { matchesSecret } from "@/lib/authorization";
import { expireOrders } from "@/lib/orders";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = (await params).token;
  if (!matchesSecret(token, process.env.CRON_TOKEN)) return new Response(null, { status: 403 });
  return Response.json({ expired: await expireOrders() }, { headers: { "Cache-Control": "no-store" } });
}
