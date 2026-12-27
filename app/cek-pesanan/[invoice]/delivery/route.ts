import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit, ipFromRequest } from "@/lib/rate-limit";
import { invoice, phone, phoneCandidates } from "@/lib/validation";

const deliveryInput = z.object({ phone });
const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request, { params }: { params: Promise<{ invoice: string }> }) {
  const number = invoice.safeParse((await params).invoice);
  const ip = ipFromRequest(request);
  if (
    !checkRateLimit("delivery-ip", ip, 20, 60_000) ||
    (number.success && !checkRateLimit("delivery-ip-invoice", ip + ":" + number.data, 10, 60_000))
  ) {
    return Response.json({ error: "Terlalu banyak percobaan. Coba lagi dalam satu menit." }, { status: 429, headers });
  }
  const input = deliveryInput.safeParse(await request.json().catch(() => null));
  if (!input.success || !number.success) {
    return Response.json({ error: "Periksa nomor WhatsApp dan invoice." }, { status: 400, headers });
  }
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: "Layanan pesanan belum tersedia." }, { status: 503, headers });
  }
  const candidates = phoneCandidates(input.data.phone);
  const order = await db().order.findFirst({
    where: { invoiceNumber: number.data, customer: { phone: { in: candidates } }, status: { in: ["paid", "delivered"] } },
    select: { items: { select: { productName: true, deliveryContent: true } } },
  });
  if (!order) {
    return Response.json({ error: "Data pesanan tidak cocok atau pembayaran belum terverifikasi." }, { status: 404, headers });
  }
  return Response.json({ content: order.items.map(({ productName, deliveryContent }) => ({
    name: productName, text: deliveryContent || "Hubungi admin untuk pengiriman.",
  })) }, { headers });
}
