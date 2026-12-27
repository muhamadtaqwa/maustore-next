import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, QrCode, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { productBySlug, productImage } from "@/lib/catalog";
import { productVisual } from "@/lib/store-icons";
import { rupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await productBySlug(slug);
  if (!product) notFound();
  const image = productImage(product.image);
  const visual = productVisual(product.name, product.slug);
  const VisualIcon = visual.icon;

  return (
    <div className="grid gap-6">
      <Link href="/produk" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden /> Kembali ke Katalog
      </Link>

      <section className="panel grid gap-6 md:grid-cols-[0.85fr_1.15fr] md:items-start">
        <div className={`grid min-h-[260px] place-items-center overflow-hidden rounded-2xl border border-border p-6 ${image ? "bg-muted" : visual.bg}`}>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- Catalog accepts legacy image hosts.
            <img src={image} alt={product.name} className="max-h-72 w-full object-contain" />
          ) : (
            <div className={`grid h-28 w-28 place-items-center rounded-3xl bg-white shadow-sm ${visual.fg}`}>
              <VisualIcon size={56} strokeWidth={1.6} aria-hidden />
            </div>
          )}
        </div>

        <div className="grid gap-4">
          {product.categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.categories.map(({ category }) => (
                <Link
                  key={category.slug}
                  href={`/produk?kategori=${encodeURIComponent(category.slug)}`}
                  className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}

          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{product.name}</h1>

          {product.description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.description}
            </p>
          )}

          <div className="grid gap-2 rounded-2xl border border-border bg-surface p-4 text-xs font-medium text-foreground sm:grid-cols-3">
            <span className="inline-flex items-center gap-2"><QrCode size={16} className="text-primary" aria-hidden /> Bayar via QRIS</span>
            <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-success" aria-hidden /> Kode unik otomatis</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-primary" aria-hidden /> Verifikasi aman</span>
          </div>
        </div>
      </section>

      <section aria-label="Varian produk" className="grid gap-4">
        <div className="section-head">
          <h2 className="section-title">
            Pilih <strong>Varian Produk</strong>
          </h2>
        </div>

        {product.variants.length === 0 ? (
          <p className="panel text-muted-foreground">Varian belum tersedia.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {product.variants.map((variant) => {
              const ready = variant.stock > 0;
              return (
                <div
                  key={variant.id.toString()}
                  className={`panel flex flex-wrap items-center justify-between gap-4 transition ${
                    ready ? "hover:border-primary hover:shadow-[0_8px_20px_rgba(0,142,204,0.1)]" : "opacity-75"
                  }`}
                >
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-foreground">{variant.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {[variant.duration, variant.accountType].filter(Boolean).join(" · ") || "Produk digital"}
                    </p>
                    <p className="pt-1 text-lg font-extrabold text-primary">{rupiah(variant.price.toString())}</p>
                    <p className={`text-xs font-semibold ${ready ? "text-success" : "text-muted-foreground"}`}>
                      {ready ? `Stok ${variant.stock} tersedia` : "Stok habis"}
                    </p>
                  </div>
                  {ready ? (
                    <Button asChild>
                      <Link href={`/checkout/${slug}?variant=${variant.id}`}>Beli Sekarang</Link>
                    </Button>
                  ) : (
                    <Button disabled variant="outline">Stok habis</Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
