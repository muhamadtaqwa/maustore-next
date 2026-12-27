import type { Prisma } from "@/generated/prisma/client";

const divider = "\n===\n";
const MAX_TEXT_BYTES = 65535;

export class StockError extends Error {
  status: number;
  constructor(message: string, status = 409) {
    super(message);
    this.status = status;
  }
}

function parse(content: string | null) {
  const raw = (content ?? "").replaceAll("\r\n", "\n").trim();
  const split = /^\s*===[ \t]*$/m.test(raw);
  const blocks = raw ? raw.split(/^[ \t]*===[ \t]*$/m).map((block) => block.trim()).filter(Boolean) : [];
  return { split, blocks };
}

function serialize(blocks: string[]) {
  if (blocks.length === 1) return blocks[0] + "\n===";
  return blocks.join(divider);
}

export async function lockVariant(tx: Prisma.TransactionClient, id: bigint) {
  await tx.$queryRaw`SELECT id FROM product_variants WHERE id = ${id} FOR UPDATE`;
  return tx.productVariant.findUnique({ where: { id } });
}

type Variant = NonNullable<Awaited<ReturnType<typeof lockVariant>>>;

export async function consume(tx: Prisma.TransactionClient, variant: Variant, quantity: number) {
  if (variant.stock < quantity) throw new StockError("Stok web tidak mencukupi.", 409);
  const { split, blocks } = parse(variant.deliveryContent);
  if (split && blocks.length < quantity) {
    throw new StockError("Konten stok tidak mencukupi.", 409);
  }
  const taken = blocks.slice(0, split ? quantity : 1);
  const stock = variant.stock - quantity;
  await tx.productVariant.update({
    where: { id: variant.id },
    data: { stock, ...(split && { deliveryContent: serialize(blocks.slice(quantity)) }) },
  });
  return { stock, content: taken.join(divider) };
}

export async function restore(tx: Prisma.TransactionClient, variant: Variant, content: string | null, quantity: number) {
  const current = parse(variant.deliveryContent);
  const restored = parse(content);
  const combine = variant.deliveryType !== "link" && restored.blocks.length > 0 &&
    (current.blocks.length === 0 || current.split || restored.split);
  const nextContent = combine ? serialize([...restored.blocks, ...current.blocks]) : undefined;
  if (nextContent !== undefined && Buffer.byteLength(nextContent) > MAX_TEXT_BYTES) {
    throw new StockError("Konten stok melebihi batas 65.535 byte.", 422);
  }
  const stock = variant.stock + quantity;
  await tx.productVariant.update({
    where: { id: variant.id },
    data: { stock, ...(nextContent !== undefined && { deliveryContent: nextContent }) },
  });
  return stock;
}
