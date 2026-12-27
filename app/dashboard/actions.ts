"use server";

import { compare } from "bcryptjs";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/action-form";
import { endAdminSession, requireAdmin, startAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkRateLimit, clearRateLimit, clientIp } from "@/lib/rate-limit";
import { id, productImageInput, slug } from "@/lib/validation";
import { restoreOrderStock } from "@/lib/orders";
import { Prisma } from "@/generated/prisma/client";

const credentials = z.object({
  email: z.email().max(255),
  password: z.string().min(1).refine((password) => Buffer.byteLength(password) <= 72),
});

export async function login(_: FormState, data: FormData): Promise<FormState> {
  if (!process.env.DATABASE_URL) return { error: "Database MariaDB belum dikonfigurasi." };
  const parsed = credentials.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { error: "Email atau kata sandi salah." };

  const email = parsed.data.email.toLowerCase();
  const ip = await clientIp();
  const ipEmailKey = ip + ":" + email;
  if (
    !checkRateLimit("login-ip-email", ipEmailKey, 5, 60_000) ||
    !checkRateLimit("login-ip", ip, 20, 60_000)
  ) {
    return { error: "Terlalu banyak percobaan. Coba lagi dalam satu menit." };
  }

  const user = await db().user.findUnique({ where: { email }, select: { id: true, password: true } });
  const hash = user?.password.replace(/^\$2y\$/, "$2b$") ?? "$2b$12$C6UzMDM.H6dfI/f/IKcEe.5fVGk3qABe5plz4Q6cB1r54LefrZqI2";
  if (!await compare(parsed.data.password, hash) || !user) return { error: "Email atau kata sandi salah." };

  clearRateLimit("login-ip-email", ipEmailKey);
  await startAdminSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await endAdminSession();
  redirect("/dashboard/login");
}

const details = z.object({ name: z.string().trim().min(1).max(255), slug, description: z.string().max(16000) });

function isUniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function saveCategory(categoryId: string | null, _: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = details.safeParse(Object.fromEntries(data));
  const key = id.safeParse(categoryId);
  if (!fields.success || (categoryId !== null && !key.success)) return { error: "Nama dan slug kategori wajib diisi." };
  const values = { ...fields.data, isActive: data.has("is_active") };
  try {
    if (key.success) await db().category.update({ where: { id: key.data }, data: values });
    else await db().category.create({ data: values });
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "Slug kategori sudah digunakan." };
    throw error;
  }
  revalidateTag("categories", { expire: 0 });
  revalidatePath("/", "layout");
  redirect("/dashboard/categories");
}

const productFields = details.extend({ image: productImageInput });

export async function saveProduct(productId: string | null, _: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = productFields.safeParse(Object.fromEntries(data));
  const categories = z.array(id).max(100).safeParse(data.getAll("categories"));
  const key = id.safeParse(productId);
  if (!fields.success || !categories.success || (productId !== null && !key.success)) return { error: "Periksa nama, slug, dan kategori produk." };

  const values = { ...fields.data, isActive: data.has("is_active") };
  const links = [...new Set(categories.data)].map((categoryId) => ({ categoryId }));
  let saved: { id: bigint };
  try {
    saved = key.success
      ? await db().product.update({ where: { id: key.data }, data: { ...values, categories: { deleteMany: {}, create: links } } })
      : await db().product.create({ data: { ...values, categories: { create: links } } });
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "Slug produk sudah digunakan." };
    throw error;
  }
  revalidatePath("/produk");
  redirect("/dashboard/products/" + saved.id + "/edit");
}

const variantFields = z.object({
  name: z.string().trim().min(1).max(255),
  duration: z.string().trim().max(255),
  accountType: z.string().trim().max(255),
  stock: z.coerce.number().int().min(0).max(2147483647),
  price: z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/).refine((price) => Number(price) > 0),
  deliveryType: z.enum(["link", "account"]),
  deliveryContent: z.string().refine((content) => Buffer.byteLength(content) <= 65535),
});

export async function saveVariant(productId: string, variantId: string | null, _: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = variantFields.safeParse(Object.fromEntries(data));
  const parent = id.safeParse(productId);
  const key = id.safeParse(variantId);
  if (!fields.success || !parent.success || (variantId !== null && !key.success)) return { error: "Periksa nama, harga, stok, dan konten pengiriman." };
  const values = { ...fields.data, isActive: data.has("is_active") };
  if (key.success) {
    const updated = await db().productVariant.updateMany({ where: { id: key.data, productId: parent.data }, data: values });
    if (!updated.count) return { error: "Varian tidak ditemukan." };
  } else {
    await db().productVariant.create({ data: { ...values, productId: parent.data } });
  }
  revalidatePath("/produk");
  redirect("/dashboard/products/" + productId + "/edit");
}

export async function removeCategory(raw: string) {
  await requireAdmin();
  const categoryId = id.safeParse(raw);
  if (categoryId.success) await db().category.deleteMany({ where: { id: categoryId.data } });
  revalidateTag("categories", { expire: 0 });
  revalidatePath("/", "layout");
  redirect("/dashboard/categories");
}

export async function changeOrder(raw: string, status: "paid" | "delivered" | "failed") {
  const user = await requireAdmin();
  const key = id.safeParse(raw);
  if (!key.success || !["paid", "delivered", "failed"].includes(status)) return;
  const now = new Date();
  await db().$transaction(async (tx) => {
    const result = await tx.order.updateMany({
      where: { id: key.data, status: status === "delivered" ? "paid" : "pending" },
      data: {
        status,
        ...(status === "paid" && { paidAt: now, paymentVerifiedAt: now, paymentVerifiedBy: user.id }),
        ...(status === "delivered" && { deliveredAt: now }),
      },
    });
    if (result.count && status === "failed") await restoreOrderStock(tx, key.data);
  });
  revalidatePath("/checkout");
  revalidatePath("/cek-pesanan");
  redirect("/dashboard/orders/" + raw);
}
