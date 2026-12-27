import { createHash } from "node:crypto";
import { z } from "zod";
import { matchesSecret } from "@/lib/authorization";
import { db } from "@/lib/db";
import { restoreOrderStock } from "@/lib/orders";
import { invoice } from "@/lib/validation";

const callbackFields = z.object({
  amount: z.union([z.string(), z.number()]).transform(String).pipe(z.string().regex(/^\d{1,12}(?:\.\d{1,2})?$/)),
  merchantOrderId: invoice,
  signature: z.string().regex(/^[a-f0-9]{32}$/i),
  reference: z.string().min(1).max(255),
  resultCode: z.string().max(2),
});

export async function POST(request: Request) {
  const merchant = process.env.DUITKU_MERCHANT_CODE;
  const apiKey = process.env.DUITKU_API_KEY;
  if (!merchant || !apiKey) return Response.json({ success: false, message: "Duitku is not configured" }, { status: 503 });

  const raw = await (request.headers.get("content-type")?.includes("application/json")
    ? request.json()
    : request.formData().then((form) => Object.fromEntries(form))).catch(() => null);
  const parsed = callbackFields.safeParse(raw);
  if (!parsed.success) return Response.json({ success: false, message: "Invalid callback" }, { status: 400 });

  const { amount, merchantOrderId, signature, reference, resultCode } = parsed.data;
  // Duitku specifies this signature format for legacy callbacks.
  const expected = createHash("md5").update(merchant + amount + merchantOrderId + apiKey).digest("hex");
  if (!matchesSecret(signature.toLowerCase(), expected)) return Response.json({ success: false, message: "Invalid signature" }, { status: 400 });

  return db().$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { invoiceNumber: merchantOrderId } });
    if (!order || !order.duitkuReference) return Response.json({ success: false, message: "Order not found" }, { status: 404 });
    if (!order.totalAmount.equals(amount) || order.duitkuReference !== reference) {
      return Response.json({ success: false, message: "Amount or reference mismatch" }, { status: 400 });
    }
    if (resultCode === "00" || resultCode === "01") {
      const success = resultCode === "00";
      const claimed = await tx.order.updateMany({
        where: { id: order.id, status: "pending" },
        data: success ? { status: "paid", paidAt: new Date(), paymentMethod: "qris", paymentReference: reference } : { status: "failed" },
      });
      if (claimed.count && !success) await restoreOrderStock(tx, order.id);
    }
    return Response.json({ success: true });
  });
}
