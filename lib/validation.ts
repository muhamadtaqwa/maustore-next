import { z } from "zod";

export function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("08")) return "62" + digits.slice(1);
  return digits;
}

export function phoneCandidates(raw: string) {
  const trimmed = raw.trim();
  const normalized = normalizePhone(trimmed);
  const candidates = new Set<string>([trimmed, normalized]);
  if (normalized.startsWith("628")) {
    candidates.add("0" + normalized.slice(2));
    candidates.add("+" + normalized);
  } else if (normalized) {
    candidates.add("+" + normalized);
  }
  return [...candidates];
}

export const id = z.string().regex(/^[1-9][0-9]{0,19}$/).transform(BigInt)
  .refine((value) => value <= 18446744073709551615n);
export const slug = z.string().trim().max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const invoice = z.string().trim().toUpperCase().regex(/^INV-[0-9]{8}-[A-Z0-9]{6,32}$/);
export const phone = z.string().trim()
  .regex(/^\+?[0-9\s-]{9,25}$/, "Masukkan nomor WhatsApp yang valid.")
  .transform(normalizePhone)
  .refine((value) => value.length >= 9 && value.length <= 20, "Masukkan nomor WhatsApp yang valid.");
export const productImageInput = z.string().trim().max(255).refine((value) => {
  if (!value) return true;
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }
  if (value.startsWith("//") || value.includes("\\") || value.includes(":") || value.split("/").includes("..")) {
    return false;
  }
  return true;
}, "URL atau path gambar tidak valid.");
export const checkoutInput = z.object({ slug, variant: id, phone });
export const botStockInput = z.object({
  variant_id: z.union([z.number().int().positive().max(Number.MAX_SAFE_INTEGER).transform(String), z.string()]).pipe(id),
  qty: z.coerce.number().int().min(1).max(100),
  reason: z.string().max(100).nullish(),
  items: z.array(z.string().max(65535)).max(100).nullish(),
});
