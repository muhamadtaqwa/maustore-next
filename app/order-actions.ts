"use server";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkoutInput, invoice } from "@/lib/validation";
import { createOrder, OrderError, publicOrder } from "@/lib/orders";
import { db } from "@/lib/db";
import { proofExtension, proofPath } from "@/lib/proofs";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import type { FormState } from "@/components/action-form";

export async function checkout(_: FormState, data: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!checkRateLimit("checkout-ip", ip, 10, 60_000)) {
    return { error: "Terlalu banyak percobaan checkout. Coba lagi dalam satu menit." };
  }
  const input = checkoutInput.safeParse(Object.fromEntries(data));
  if (!input.success) return { error: "Pilih varian dan masukkan nomor WhatsApp yang valid." };
  let number: string;
  try {
    const result = await createOrder(input.data.slug, input.data.variant, input.data.phone);
    number = result.invoiceNumber;
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    throw error;
  }

  redirect("/checkout/" + number + "/payment");
}

export async function findOrder(_: FormState, data: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!checkRateLimit("find-order-ip", ip, 20, 60_000)) {
    return { error: "Terlalu banyak percobaan. Coba lagi dalam satu menit." };
  }
  const number = invoice.safeParse(data.get("invoice"));
  if (!number.success || !await publicOrder(number.data)) return { error: "Pesanan tidak ditemukan. Periksa nomor invoice." };
  redirect("/cek-pesanan/" + number.data);
}

export async function uploadProof(number: string, _: FormState, data: FormData): Promise<FormState> {
  if (!invoice.safeParse(number).success) return { error: "Invoice tidak valid." };
  const ip = await clientIp();
  if (
    !checkRateLimit("upload-proof-ip", ip, 10, 60_000) ||
    !checkRateLimit("upload-proof-invoice", number, 5, 60_000)
  ) {
    return { error: "Terlalu banyak percobaan unggah. Coba lagi dalam satu menit." };
  }
  const proof = data.get("payment_proof");
  if (!(proof instanceof File) || proof.size === 0 || proof.size > 4 * 1024 * 1024) {
    return { error: "Pilih gambar bukti pembayaran maksimal 4 MB." };
  }
  const order = await publicOrder(number);
  if (!order || order.status !== "pending" || order.paymentProof || (order.expiredAt && order.expiredAt <= new Date())) {
    return { error: "Pesanan sudah tidak menerima bukti pembayaran." };
  }

  const bytes = Buffer.from(await proof.arrayBuffer());
  const extension = proofExtension(bytes);
  if (!extension) return { error: "Gunakan gambar PNG, JPEG, atau WebP." };
  const filename = randomUUID() + "." + extension;
  const destination = proofPath(filename);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes, { flag: "wx" });

  try {
    const updated = await db().order.updateMany({
      where: { invoiceNumber: number, status: "pending", paymentProof: null, OR: [{ expiredAt: null }, { expiredAt: { gt: new Date() } }] },
      data: { paymentProof: "next:" + filename },
    });
    if (!updated.count) {
      await unlink(destination);
      return { error: "Pesanan sudah tidak menerima bukti pembayaran." };
    }
  } catch (error) {
    await unlink(destination).catch(() => undefined);
    throw error;
  }
  revalidatePath("/checkout/" + number + "/payment");
  return {};
}
