import Link from "next/link";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; halaman?: string }> }) {
  await requireAdmin();
  const { q, halaman } = z.object({
    q: z.string().trim().max(100).catch(""),
    halaman: z.coerce.number().int().min(1).max(10000).catch(1),
  }).parse(await searchParams);
  const customers = await db().customer.findMany({
    where: q ? { OR: [{ phone: { contains: q } }, { name: { contains: q } }, { email: { contains: q } }] } : {},
    orderBy: { id: "desc" }, skip: (halaman - 1) * 25, take: 26,
    include: { _count: { select: { orders: true } } },
  });
  const link = (page: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (page > 1) params.set("halaman", String(page));
    const qs = params.toString();
    return qs ? "/dashboard/customers?" + qs : "/dashboard/customers";
  };
  return <section className="panel grid gap-4">
    <h1 className="text-2xl font-bold">Pelanggan</h1>
    <form className="flex gap-2"><Input name="q" defaultValue={q} placeholder="Cari pelanggan" aria-label="Cari pelanggan" /><Button>Cari</Button></form>
    <div className="overflow-x-auto"><table className="table-grid"><thead><tr><th>Nama</th><th>WhatsApp</th><th>Email</th><th>Pesanan</th></tr></thead>
      <tbody>{customers.slice(0, 25).map((customer) => <tr key={customer.id.toString()}><td>{customer.name || "—"}</td><td>{customer.phone}</td><td>{customer.email || "—"}</td><td>{customer._count.orders}</td></tr>)}</tbody>
    </table></div>
    {!customers.length && <p className="text-sm text-muted-foreground">Tidak ada pelanggan.</p>}
    <div className="flex gap-2">
      {halaman > 1 && <Button asChild variant="outline"><Link href={link(halaman - 1)}>Sebelumnya</Link></Button>}
      {customers.length > 25 && <Button asChild variant="outline"><Link href={link(halaman + 1)}>Berikutnya</Link></Button>}
    </div>
  </section>;
}
