import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { rupiah } from "@/lib/utils";

export default async function DashboardPage() {
  await requireAdmin();
  const [products, customers, pending, sales] = await Promise.all([
    db().product.count(), db().customer.count(), db().order.count({ where: { status: "pending" } }),
    db().order.aggregate({ where: { status: { in: ["paid", "delivered"] } }, _sum: { totalAmount: true } }),
  ]);
  return <section className="grid gap-5">
    <h1 className="text-3xl font-bold">Dashboard</h1>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[["Produk", products], ["Pelanggan", customers], ["Pesanan tertunda", pending], ["Penjualan", rupiah(sales._sum.totalAmount?.toString() ?? 0)]].map(([name, value]) => <article className="panel" key={name}><h2 className="text-sm text-muted-foreground">{name}</h2><p className="mt-2 text-2xl font-bold">{value}</p></article>)}
    </div>
  </section>;
}
