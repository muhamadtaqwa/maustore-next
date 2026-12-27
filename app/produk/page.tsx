import Link from "next/link";
import { Package, Search } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { catalog, productImage } from "@/lib/catalog";
import { rupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; kategori?: string; halaman?: string }> }) {
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const category = typeof query.kategori === "string" ? query.kategori.slice(0, 255) : "";
  const rawPage = Number(query.halaman);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 10000 ? rawPage : 1;
  const { products, categories, hasMore, configured } = await catalog(q, category, page);

  const pageLink = (target: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("kategori", category);
    if (target > 1) params.set("halaman", String(target));
    const qs = params.toString();
    return qs ? "/produk?" + qs : "/produk";
  };

  return (
    <div className="grid gap-7">
      <Reveal className="rounded-3xl bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-14">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Produk digital MauStore</h1>
        <p className="mt-3 text-slate-300">Pilih varian yang tersedia dan bayar melalui QRIS.</p>
      </Reveal>
      <form action="/produk" className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="search">Cari produk</label>
        <Input id="search" name="q" placeholder="Cari produk" defaultValue={q} className="min-w-44 flex-1" />
        <label className="sr-only" htmlFor="category">Kategori</label>
        <select id="category" name="kategori" defaultValue={category} className="rounded-lg border border-border bg-card px-3 text-sm">
          <option value="">Semua kategori</option>
          {categories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
        </select>
        <Button><Search size={16} /> Cari</Button>
      </form>
      {products.length === 0 && <p className="panel text-muted-foreground">{configured ? "Belum ada produk yang sesuai." : "Katalog tersedia setelah database MariaDB dikonfigurasi."}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const image = productImage(product.image);
          const available = product.variants.filter((variant) => variant.stock > 0);
          return <Link key={product.slug} href={"/produk/" + product.slug} className="panel grid gap-4 transition hover:border-primary">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- Catalog accepts legacy image hosts.
              <img src={image} alt="" className="h-36 w-full rounded-xl object-cover" />
            ) : <div className="grid h-36 place-items-center rounded-xl bg-muted text-primary"><Package size={40} aria-hidden /></div>}
            <div>
              <h2 className="text-lg font-semibold">{product.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{available.length ? "Mulai " + rupiah(available[0].price.toString()) : "Stok habis"}</p>
            </div>
          </Link>;
        })}
      </div>
      {(page > 1 || hasMore) && (
        <div className="flex gap-2">
          {page > 1 && <Button asChild variant="outline"><Link href={pageLink(page - 1)}>Sebelumnya</Link></Button>}
          {hasMore && <Button asChild variant="outline"><Link href={pageLink(page + 1)}>Berikutnya</Link></Button>}
        </div>
      )}
    </div>
  );
}
