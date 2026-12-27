import { createHash } from "node:crypto";
import { botAuthorized } from "@/lib/authorization";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  if (!botAuthorized(request)) return Response.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const products = (await db().product.findMany({ include: { variants: { orderBy: { id: "asc" } } }, orderBy: { id: "asc" } })).map((product) => ({
    id: Number(product.id), name: product.name, slug: product.slug, description: product.description,
    is_active: product.isActive, updated_at: product.updatedAt,
    variants: product.variants.map((variant) => ({
      id: Number(variant.id), name: variant.name, duration: variant.duration, account_type: variant.accountType,
      price: Number(variant.price), stock: variant.stock, delivery_type: variant.deliveryType,
      delivery_content: variant.deliveryContent, is_active: variant.isActive, updated_at: variant.updatedAt,
    })),
  }));
  const etag = '"' + createHash("sha256").update(JSON.stringify(products)).digest("hex") + '"';
  const headers = { ETag: etag, "Cache-Control": "private, no-cache" };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return Response.json({ ok: true, synced_at: new Date().toISOString(), products }, { headers });
}
