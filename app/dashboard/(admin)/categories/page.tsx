import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await db().category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return <section className="panel grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Kategori</h1><Button asChild><Link href="/dashboard/categories/create">Tambah kategori</Link></Button></div>
    <div className="overflow-x-auto"><table className="table-grid"><thead><tr><th>Nama</th><th>Produk</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>{categories.map((category) => <tr key={category.id.toString()}><td>{category.name}</td><td>{category._count.products}</td><td>{category.isActive ? "Aktif" : "Nonaktif"}</td><td><Link className="font-semibold text-primary" href={"/dashboard/categories/" + category.id + "/edit"}>Ubah</Link></td></tr>)}</tbody>
    </table></div>
    {!categories.length && <p className="text-sm text-muted-foreground">Tidak ada kategori.</p>}
  </section>;
}
