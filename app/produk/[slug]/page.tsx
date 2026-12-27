import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { productBySlug, productImage } from "@/lib/catalog";
import { rupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await productBySlug(slug);
  if (!product) notFound();
  const image = productImage(product.image);
  return <div className="grid gap-5">
    <Link href="/produk" className="flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={16} /> Katalog</Link>
    <section className="panel grid gap-4">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element -- Catalog accepts legacy image hosts.
        <img src={image} alt="" className="max-h-64 rounded-xl object-contain object-left" />
      )}
      <h1 className="text-3xl font-bold">{product.name}</h1>
      {product.description && <p className="whitespace-pre-line text-muted-foreground">{product.description}</p>}
    </section>
    <section aria-label="Varian" className="grid gap-3">
      {product.variants.length === 0 && <p className="panel">Varian belum tersedia.</p>}
      {product.variants.map((variant) => <div key={variant.id.toString()} className="panel flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="font-semibold">{variant.name}</h2><p className="text-sm text-muted-foreground">{[variant.duration, variant.accountType, rupiah(variant.price.toString()), "Stok " + variant.stock].filter(Boolean).join(" · ")}</p></div>
        {variant.stock > 0 ? <Button asChild><Link href={"/checkout/" + slug + "?variant=" + variant.id}>Beli</Link></Button> : <Button disabled>Stok habis</Button>}
      </div>)}
    </section>
  </div>;
}
