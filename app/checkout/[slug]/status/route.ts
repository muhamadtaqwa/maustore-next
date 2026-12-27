import { publicOrder } from "@/lib/orders";
import { invoice } from "@/lib/validation";

const headers = { "Cache-Control": "no-store" };

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const parsed = invoice.safeParse((await params).slug);
  if (!parsed.success) return Response.json({ message: "Invoice tidak valid." }, { status: 400, headers });
  const order = await publicOrder(parsed.data);
  if (!order) return Response.json({ message: "Pesanan tidak ditemukan." }, { status: 404, headers });
  return Response.json({ status: order.status, paid_at: order.paidAt, proof_uploaded: !!order.paymentProof }, { headers });
}
