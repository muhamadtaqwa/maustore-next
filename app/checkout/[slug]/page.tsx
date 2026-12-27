import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { checkout } from "@/app/order-actions";
import { productBySlug } from "@/lib/catalog";
import { rupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ variant?: string }> }) {
  const [{ slug }, { variant: selected }] = await Promise.all([params, searchParams]);
  const product = await productBySlug(slug);
  const variant = product?.variants.find((item) => item.id.toString() === selected);
  if (!product || !variant) notFound();

  return <section className="panel mx-auto grid max-w-xl gap-5">
    <h1 className="text-3xl font-bold">Checkout</h1>
    <div className="rounded-xl bg-muted p-4">
      <p className="font-bold">{product.name}</p>
      <p className="text-sm text-muted-foreground">{variant.name} · {rupiah(variant.price.toString())}</p>
    </div>
    {variant.stock > 0 ? <ActionForm action={checkout} label="Lanjut ke pembayaran">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="variant" value={variant.id.toString()} />
      <label className="form-label">Nomor WhatsApp<Input type="tel" name="phone" minLength={9} maxLength={25} autoComplete="tel" placeholder="081234567890" required /></label>
    </ActionForm> : <p>Stok varian habis.</p>}
  </section>;
}
