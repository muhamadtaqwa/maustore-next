import { botAuthorized } from "@/lib/authorization";
import { db } from "@/lib/db";
import { consume, lockVariant, restore, StockError } from "@/lib/stock";
import { botStockInput } from "@/lib/validation";

export async function botStock(request: Request, mode: "deduct" | "restore") {
  if (!botAuthorized(request)) return Response.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  const input = botStockInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ ok: false, message: "Data stok tidak valid." }, { status: 422 });

  const { variant_id, qty, items } = input.data;
  try {
    return await db().$transaction(async (tx) => {
      const variant = await lockVariant(tx, variant_id);
      if (!variant) return Response.json({ ok: false, message: "Varian tidak ditemukan." }, { status: 404 });

      if (mode === "deduct") {
        if (variant.stock < qty) return Response.json({ ok: false, message: "Stok web tidak mencukupi.", stock: variant.stock }, { status: 409 });
        const result = await consume(tx, variant, qty);
        return Response.json({ ok: true, variant_id: Number(variant_id), stock: result.stock, consumed: result.content });
      }
      const content = items?.map((item) => item.trim()).filter(Boolean).join("\n===\n") || null;
      if (content && Buffer.byteLength(content) > 65535) return Response.json({ ok: false, message: "Konten stok terlalu panjang." }, { status: 422 });
      const stock = await restore(tx, variant, content, qty);
      return Response.json({ ok: true, variant_id: Number(variant_id), stock });
    });
  } catch (error) {
    if (error instanceof StockError) {
      return Response.json({ ok: false, message: error.message }, { status: error.status });
    }
    throw error;
  }
}
