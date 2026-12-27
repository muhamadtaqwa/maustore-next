import { randomBytes, randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { consume, lockVariant, restore, StockError } from "@/lib/stock";
import { normalizePhone, phoneCandidates } from "@/lib/validation";

export class OrderError extends Error {}

const EXPIRE_BATCH_SIZE = 100;

function newInvoice() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return "INV-" + date + "-" + randomBytes(12).toString("hex").toUpperCase();
}

export async function createOrder(slug: string, variantId: bigint, rawPhone: string) {
  const phone = normalizePhone(rawPhone);
  const candidates = phoneCandidates(rawPhone);

  for (let attempt = 0; ; attempt++) {
    try {
      return await db().$transaction(async (tx) => {
        const variant = await lockVariant(tx, variantId);
        if (!variant?.isActive || variant.stock <= 0) throw new OrderError("Stok varian habis.");
        const product = await tx.product.findFirst({ where: { id: variant.productId, slug, isActive: true } });
        if (!product) throw new OrderError("Produk atau varian tidak tersedia.");

        const now = new Date();
        let uniqueCode = 0;
        if (process.env.QRIS_ENABLE_UNIQUE_CODE !== "false") {
          const pending = await tx.order.findMany({
            where: {
              status: "pending",
              totalAmount: { gte: variant.price.plus(100), lte: variant.price.plus(999) },
              OR: [{ expiredAt: null }, { expiredAt: { gt: now } }, { paymentProof: { not: null } }],
            },
            select: { totalAmount: true },
          });
          const taken = new Set(pending.map((order) => order.totalAmount.toFixed(2)));
          const begin = randomInt(900);
          for (let offset = 0; offset < 900; offset++) {
            const code = 100 + (begin + offset) % 900;
            if (!taken.has(variant.price.plus(code).toFixed(2))) {
              uniqueCode = code;
              break;
            }
          }
          if (!uniqueCode) throw new OrderError("Nominal QRIS sedang penuh. Coba lagi nanti.");
        }

        const existingCustomer = await tx.customer.findFirst({
          where: { phone: { in: candidates } },
          select: { id: true },
        });
        const customer = existingCustomer ?? await tx.customer.create({
          data: { phone },
          select: { id: true },
        });
        const allocation = await consume(tx, variant, 1);
        const configuredMinutes = Number(process.env.QRIS_EXPIRY_MINUTES || 60);
        const minutes = Number.isInteger(configuredMinutes) && configuredMinutes > 0 && configuredMinutes <= 1440 ? configuredMinutes : 60;

        return tx.order.create({
          data: {
            invoiceNumber: newInvoice(), customerId: customer.id, uniqueCode,
            totalAmount: variant.price.plus(uniqueCode), paymentMethod: "qris_manual",
            expiredAt: new Date(now.getTime() + minutes * 60_000),
            items: { create: {
              productId: product.id, productVariantId: variant.id, productName: product.name,
              variantName: variant.name, deliveryContent: allocation.content,
              price: variant.price, subtotal: variant.price,
            } },
          },
          select: { invoiceNumber: true },
        });
      }, { isolationLevel: "Serializable", timeout: 10000 });
    } catch (error) {
      if (error instanceof StockError) throw new OrderError(error.message);
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || !["P2034", "P2002"].includes(error.code) || attempt >= 3) throw error;
    }
  }
}

export async function expireOrders(limit = EXPIRE_BATCH_SIZE) {
  const now = new Date();
  const candidates = await db().order.findMany({
    where: { status: "pending", paymentProof: null, expiredAt: { lte: now } },
    orderBy: { expiredAt: "asc" },
    take: limit,
    select: { id: true },
  });
  let expired = 0;
  for (const { id } of candidates) {
    const completed = await db().$transaction(async (tx) => {
      const claimed = await tx.order.updateMany({
        where: { id, status: "pending", paymentProof: null, expiredAt: { lte: now } },
        data: { status: "expired" },
      });
      if (!claimed.count) return false;
      await restoreOrderStock(tx, id);
      return true;
    });
    if (completed) expired++;
  }
  return expired;
}

export async function restoreOrderStock(tx: Prisma.TransactionClient, id: bigint) {
  const items = await tx.orderItem.findMany({ where: { orderId: id }, orderBy: { productVariantId: "asc" } });
  for (const item of items) {
    if (item.productVariantId === null) continue;
    const variant = await lockVariant(tx, item.productVariantId);
    if (variant) await restore(tx, variant, item.deliveryContent, item.quantity);
  }
}

export async function publicOrder(invoice: string) {
  if (!process.env.DATABASE_URL) return null;
  return db().order.findUnique({
    where: { invoiceNumber: invoice },
    select: {
      invoiceNumber: true, status: true, totalAmount: true, uniqueCode: true,
      expiredAt: true, paidAt: true, paymentProof: true,
      items: { select: { id: true, productName: true, variantName: true, quantity: true, subtotal: true } },
    },
  });
}
