import path from "node:path";
import { readFile } from "node:fs/promises";
import { admin } from "@/lib/auth";
import { db } from "@/lib/db";
import { id } from "@/lib/validation";
import { proofExtension, proofPath } from "@/lib/proofs";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await admin()) return new Response(null, { status: 401 });
  const key = id.safeParse((await params).id);
  if (!key.success) return new Response(null, { status: 404 });
  const order = await db().order.findUnique({ where: { id: key.data }, select: { paymentProof: true } });
  const reference = order?.paymentProof;
  if (!reference) return new Response(null, { status: 404 });

  let filename: string;
  if (/^next:[a-f0-9-]+\.(png|jpg|webp)$/.test(reference)) filename = proofPath(reference.slice(5));
  else if (/^payment-proofs\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/i.test(reference)) {
    filename = path.resolve(process.env.LEGACY_STORAGE_DIR || "./storage/app/public", reference);
  } else return new Response(null, { status: 404 });

  const image = await readFile(/* turbopackIgnore: true */ filename).catch(() => null);
  const extension = image && proofExtension(image);
  if (!image || !extension) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), { headers: {
    "Content-Type": extension === "jpg" ? "image/jpeg" : "image/" + extension,
    "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
  } });
}
