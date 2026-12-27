import Link from "next/link";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; halaman?: string }> }) {
  await requireAdmin();
  const { q, halaman } = z.object({
    q: z.string().trim().max(100).catch(""),
    halaman: z.coerce.number().int().min(1).max(10000).catch(1),
  }).parse(await searchParams);
  const products = await db().product.findMany({
    where: q ? { name: { contains: q } } : {},
    include: { _count: { select: { variants: true } } },
    orderBy: { name: "asc" },
    skip: (halaman - 1) * 25,
    take: 26,
  });
  const link = (page: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (page > 1) params.set("halaman", String(page));
    const qs = params.toString();
    return qs ? "/dashboard/products?" + qs : "/dashboard/products";
  };
  return <section className="panel grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Produk</h1><Button asChild><Link href="/dashboard/products/create">Tambah produk</Link></Button></div>
    <form className="flex gap-2"><Input name="q" defaultValue={q} placeholder="Cari produk" aria-label="Cari produk" /><Button>Cari</Button></form>
    <div className="overflow-x-auto"><table className="table-grid"><thead><tr><th>Nama</th><th>Varian</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>{products.slice(0, 25).map((product) => <tr key={product.id.toString()}><td>{product.name}</td><td>{product._count.variants}</td><td>{product.isActive ? "Aktif" : "Nonaktif"}</td><td><Link className="font-semibold text-primary" href={"/dashboard/products/" + product.id + "/edit"}>Ubah</Link></td></tr>)}</tbody>
    </table></div>
    {!products.length && <p className="text-sm text-muted-foreground">Tidak ada produk.</p>}
    {(halaman > 1 || products.length > 25) && (
      <div className="flex gap-2">
        {halaman > 1 && <Button asChild variant="outline"><Link href={link(halaman - 1)}>Sebelumnya</Link></Button>}
        {products.length > 25 && <Button asChild variant="outline"><Link href={link(halaman + 1)}>Berikutnya</Link></Button>}
      </div>
    )}
  </section>;
}
