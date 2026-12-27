import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { checkout } from "@/app/order-actions";
import { productBySlug } from "@/lib/catalog";
import { rupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const [{ slug }, { variant: selected }] = await Promise.all([params, searchParams]);
  const product = await productBySlug(slug);
  const variant = product?.variants.find((item) => item.id.toString() === selected);
  if (!product || !variant) notFound();

  return (
    <div className="mx-auto grid max-w-xl gap-5">
      <Link href={`/produk/${slug}`} className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden /> Kembali ke produk
      </Link>
      <section className="panel grid gap-5">
        <div className="section-head">
          <h1 className="section-title">
            Form <strong>Checkout</strong>
          </h1>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4">
          <div>
            <p className="font-bold text-foreground">{product.name}</p>
            <p className="text-sm text-muted-foreground">{variant.name}</p>
          </div>
          <p className="shrink-0 text-lg font-extrabold text-primary">{rupiah(variant.price.toString())}</p>
        </div>
        {variant.stock > 0 ? (
          <ActionForm action={checkout} label="Lanjut ke Pembayaran QRIS">
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="variant" value={variant.id.toString()} />
            <label className="form-label">
              Nomor WhatsApp
              <Input
                type="tel"
                name="phone"
                minLength={9}
                maxLength={25}
                autoComplete="tel"
                placeholder="081234567890"
                required
              />
            </label>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck size={15} className="shrink-0 text-primary" aria-hidden />
              Nomor WhatsApp digunakan untuk verifikasi saat mengambil produk digital.
            </p>
          </ActionForm>
        ) : (
          <p className="text-sm font-semibold text-muted-foreground">Stok varian habis.</p>
        )}
      </section>
    </div>
  );
}
