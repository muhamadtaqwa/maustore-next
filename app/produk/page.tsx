import Link from "next/link";
import { ChevronRight, Palette, QrCode, Search, Tv, X } from "lucide-react";
import { HeroBanner } from "@/components/hero-banner";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { catalog, productImage } from "@/lib/catalog";
import { categoryVisual, productVisual } from "@/lib/store-icons";
import { rupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; halaman?: string }>;
}) {
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const category = typeof query.kategori === "string" ? query.kategori.slice(0, 255) : "";
  const rawPage = Number(query.halaman);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 10000 ? rawPage : 1;
  const { products, categories, hasMore, configured } = await catalog(q, category, page);

  const isFiltered = Boolean(q || category || page > 1);
  const activeCategoryName = categories.find((item) => item.slug === category)?.name;

  const pageLink = (target: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("kategori", category);
    if (target > 1) params.set("halaman", String(target));
    const qs = params.toString();
    return qs ? "/produk?" + qs : "/produk";
  };

  return (
    <div className="grid gap-10">
      {/* Category pill strip */}
      {categories.length > 0 && (
        <nav aria-label="Filter kategori" className="-mt-2 flex items-center gap-2 overflow-x-auto border-b border-border pb-4 no-scrollbar">
          <Link
            href="/produk"
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              !category
                ? "bg-primary text-white shadow-sm"
                : "bg-surface text-foreground hover:bg-primary/10 hover:text-primary"
            }`}
          >
            Semua Produk
          </Link>
          {categories.map((item) => {
            const active = category === item.slug;
            return (
              <Link
                key={item.slug}
                href={`/produk?kategori=${encodeURIComponent(item.slug)}`}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-foreground hover:bg-primary/10 hover:text-primary"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Hero Carousel on storefront home */}
      {!isFiltered && (
        <Reveal>
          <HeroBanner />
        </Reveal>
      )}

      {/* Filtered search indicator / mobile filter */}
      {isFiltered && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-foreground">
              {activeCategoryName ? activeCategoryName : q ? `Hasil untuk "${q}"` : "Katalog Produk"}
            </h1>
            <p className="text-sm text-muted-foreground">
              Menampilkan {products.length} produk{page > 1 ? ` · Halaman ${page}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <form action="/produk" className="flex items-center gap-2 sm:hidden">
              <label className="sr-only" htmlFor="mobile-search">Cari produk</label>
              <Input id="mobile-search" name="q" defaultValue={q} placeholder="Cari produk" className="w-44" />
              {category && <input type="hidden" name="kategori" value={category} />}
              <Button className="shrink-0 px-3" aria-label="Cari"><Search size={16} /></Button>
            </form>
            <Link
              href="/produk"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-2 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
            >
              <X size={14} aria-hidden /> Reset Filter
            </Link>
          </div>
        </section>
      )}

      {/* Product grid section */}
      <section id="semua-produk" className="grid gap-5 scroll-mt-24">
        {!isFiltered && (
          <div className="section-head">
            <h2 className="section-title">
              Dapatkan penawaran terbaik di <strong>Produk Pilihan</strong>
            </h2>
            <Link
              href="#semua-produk"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-foreground transition hover:text-primary"
            >
              Lihat Semua <ChevronRight size={16} className="text-primary" aria-hidden />
            </Link>
          </div>
        )}

        {products.length === 0 ? (
          <div className="panel py-12 text-center">
            <p className="text-base font-semibold text-foreground">
              {configured ? "Belum ada produk yang sesuai." : "Katalog tersedia setelah database MariaDB dikonfigurasi."}
            </p>
            {isFiltered && (
              <Button asChild variant="outline" className="mt-4">
                <Link href="/produk">Tampilkan semua produk</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => {
              const image = productImage(product.image);
              const available = product.variants.filter((variant) => variant.stock > 0);
              const totalStock = available.reduce((sum, variant) => sum + variant.stock, 0);
              const visual = productVisual(product.name, product.slug);
              const VisualIcon = visual.icon;
              const isReady = available.length > 0;

              return (
                <Link
                  key={product.slug}
                  href={`/produk/${product.slug}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-[0_12px_28px_rgba(0,142,204,0.12)]"
                >
                  <span
                    className={`absolute right-0 top-0 z-10 rounded-bl-xl px-2.5 py-1.5 text-[10px] font-bold tracking-wide text-white ${
                      isReady ? "bg-primary" : "bg-slate-400"
                    }`}
                  >
                    {isReady ? "READY" : "HABIS"}
                  </span>

                  <div className={`grid h-40 place-items-center overflow-hidden p-4 ${image ? "bg-muted" : visual.bg}`}>
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Catalog accepts legacy image hosts.
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className={`grid h-20 w-20 place-items-center rounded-2xl bg-white shadow-sm transition duration-300 group-hover:scale-105 ${visual.fg}`}>
                        <VisualIcon size={38} strokeWidth={1.7} aria-hidden />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-1.5 border-t border-border p-3.5">
                    <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
                      {product.name}
                    </h3>
                    <p className="text-sm font-extrabold text-foreground">
                      {isReady ? `Mulai ${rupiah(available[0].price.toString())}` : "Stok habis"}
                    </p>
                    <p
                      className={`mt-auto border-t border-border pt-2 text-xs font-semibold ${
                        isReady ? "text-success" : "text-muted-foreground"
                      }`}
                    >
                      {isReady
                        ? `Stok ${totalStock} · ${product.variants.length} varian`
                        : "Segera hadir kembali"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {(page > 1 || hasMore) && (
          <div className="flex justify-center gap-3 pt-2">
            {page > 1 && (
              <Button asChild variant="outline">
                <Link href={pageLink(page - 1)}>Sebelumnya</Link>
              </Button>
            )}
            {hasMore && (
              <Button asChild variant="outline">
                <Link href={pageLink(page + 1)}>Berikutnya</Link>
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Circular Top Categories section */}
      {!isFiltered && categories.length > 0 && (
        <section id="kategori" className="grid gap-6 scroll-mt-24">
          <div className="section-head">
            <h2 className="section-title">
              Pilih dari <strong>Kategori Unggulan</strong>
            </h2>
            <Link
              href="/produk"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-foreground transition hover:text-primary"
            >
              Semua <ChevronRight size={16} className="text-primary" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((item) => {
              const visual = categoryVisual(item.slug);
              const CatIcon = visual.icon;
              return (
                <Link
                  key={item.slug}
                  href={`/produk?kategori=${encodeURIComponent(item.slug)}`}
                  className="group flex flex-col items-center gap-3 text-center"
                >
                  <div
                    className={`grid h-28 w-28 place-items-center rounded-full border-2 border-transparent ${visual.bg} transition-all duration-200 group-hover:border-primary group-hover:shadow-[0_10px_24px_rgba(0,142,204,0.14)]`}
                  >
                    <CatIcon size={40} strokeWidth={1.6} className={`${visual.fg} transition group-hover:scale-110`} aria-hidden />
                  </div>
                  <span className="text-sm font-semibold text-foreground transition group-hover:text-primary">
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 3-Column Highlighted Promo Cards (MegaMart Brand Strip style) */}
      {!isFiltered && (
        <section className="grid gap-5">
          <div className="section-head">
            <h2 className="section-title">
              Keunggulan <strong>MauStore</strong>
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Link
              href={categories.some((c) => c.slug === "streaming") ? "/produk?kategori=streaming" : "/produk"}
              className="group relative flex min-h-[172px] items-center justify-between overflow-hidden rounded-2xl bg-[#313131] p-6 text-white transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10" />
              <div className="relative z-10 space-y-2.5">
                <span className="inline-block rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase">
                  Hiburan
                </span>
                <p className="text-xl font-extrabold leading-tight">Streaming UHD</p>
                <p className="text-xs font-medium text-slate-300">Sharing & Private • Bergaransi</p>
              </div>
              <div className="relative z-10 grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white/10 text-white transition group-hover:scale-110">
                <Tv size={40} strokeWidth={1.6} aria-hidden />
              </div>
            </Link>

            <Link
              href={categories.some((c) => c.slug === "produktivitas") ? "/produk?kategori=produktivitas" : "/produk"}
              className="group relative flex min-h-[172px] items-center justify-between overflow-hidden rounded-2xl bg-[#FFF3CC] p-6 text-[#222222] transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#F6DE8D]/60" />
              <div className="relative z-10 space-y-2.5">
                <span className="inline-block rounded-md bg-[#F6DE8D] px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase text-[#222222]">
                  Produktivitas
                </span>
                <p className="text-xl font-extrabold leading-tight">Desain & Kerja</p>
                <p className="text-xs font-medium text-amber-900/80">Canva, CapCut & lainnya</p>
              </div>
              <div className="relative z-10 grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white/70 text-amber-700 transition group-hover:scale-110">
                <Palette size={40} strokeWidth={1.6} aria-hidden />
              </div>
            </Link>

            <Link
              href="/cek-pesanan"
              className="group relative flex min-h-[172px] items-center justify-between overflow-hidden rounded-2xl bg-[#FFECDF] p-6 text-[#222222] transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#FFD1B0]/60" />
              <div className="relative z-10 space-y-2.5">
                <span className="inline-block rounded-md bg-[#FFD1B0] px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase text-orange-950">
                  Praktis
                </span>
                <p className="text-xl font-extrabold leading-tight">Bayar QRIS</p>
                <p className="text-xs font-medium text-orange-900/80">Kode unik otomatis & aman</p>
              </div>
              <div className="relative z-10 grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white/70 text-orange-700 transition group-hover:scale-110">
                <QrCode size={40} strokeWidth={1.6} aria-hidden />
              </div>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
