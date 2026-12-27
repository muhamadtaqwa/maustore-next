import Link from "next/link";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { rupiah } from "@/lib/utils";
import { statusLabels } from "@/components/receipt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; halaman?: string }> }) {
  await requireAdmin();
  const query = await searchParams;
  const filters = z.object({
    status: z.enum(["pending", "paid", "expired", "failed", "delivered"]).optional().catch(undefined),
    q: z.string().trim().max(100).catch(""),
    halaman: z.coerce.number().int().min(1).max(10000).catch(1),
  }).parse(query);
  const orders = await db().order.findMany({
    where: {
      status: filters.status,
      ...(filters.q && { OR: [{ invoiceNumber: { contains: filters.q } }, { customer: { phone: { contains: filters.q } } }] }),
    },
    include: { customer: { select: { phone: true } } },
    orderBy: { id: "desc" }, skip: (filters.halaman - 1) * 25, take: 26,
  });
  const link = (page: number) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.status) params.set("status", filters.status);
    if (page > 1) params.set("halaman", String(page));
    const qs = params.toString();
    return qs ? "/dashboard/orders?" + qs : "/dashboard/orders";
  };
  return <section className="panel grid gap-4">
    <h1 className="text-2xl font-bold">Pesanan</h1>
    <form className="flex flex-wrap gap-2">
      <Input name="q" defaultValue={filters.q} placeholder="Invoice atau nomor WhatsApp" aria-label="Cari pesanan" className="w-auto flex-1" />
      <select name="status" defaultValue={filters.status ?? ""} aria-label="Status" className="rounded-lg border border-border px-3 text-sm">
        <option value="">Semua status</option>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select>
      <Button>Cari</Button>
    </form>
    <div className="overflow-x-auto"><table className="table-grid"><thead><tr><th>Invoice</th><th>WhatsApp</th><th>Status</th><th>Total</th></tr></thead>
      <tbody>{orders.slice(0, 25).map((order) => <tr key={order.id.toString()}>
        <td><Link className="font-semibold text-primary" href={"/dashboard/orders/" + order.id}>{order.invoiceNumber}</Link></td>
        <td>{order.customer.phone}</td><td>{statusLabels[order.status]}</td><td>{rupiah(order.totalAmount.toString())}</td>
      </tr>)}</tbody>
    </table></div>
    {!orders.length && <p className="text-sm text-muted-foreground">Tidak ada pesanan.</p>}
    <div className="flex gap-2">
      {filters.halaman > 1 && <Button asChild variant="outline"><Link href={link(filters.halaman - 1)}>Sebelumnya</Link></Button>}
      {orders.length > 25 && <Button asChild variant="outline"><Link href={link(filters.halaman + 1)}>Berikutnya</Link></Button>}
    </div>
  </section>;
}
