import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { id } from "@/lib/validation";
import { rupiah } from "@/lib/utils";
import { statusLabels } from "@/components/receipt";
import { Button } from "@/components/ui/button";
import { changeOrder } from "@/app/dashboard/actions";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const raw = (await params).id;
  const key = id.safeParse(raw);
  if (!key.success) notFound();
  const order = await db().order.findUnique({ where: { id: key.data }, include: { customer: true, items: true } });
  if (!order) notFound();

  return <section className="panel grid gap-5">
    <div><p className="text-sm text-primary">{statusLabels[order.status]}</p><h1 className="break-all text-2xl font-bold">{order.invoiceNumber}</h1></div>
    <dl className="grid gap-2 text-sm"><div><dt className="inline font-semibold">WhatsApp </dt><dd className="inline">{order.customer.phone}</dd></div><div><dt className="inline font-semibold">Total </dt><dd className="inline">{rupiah(order.totalAmount.toString())}</dd></div></dl>
    <ul className="grid gap-2">{order.items.map((item) => <li className="rounded-xl bg-muted p-3" key={item.id.toString()}>{item.productName} · {item.variantName} × {item.quantity}</li>)}</ul>
    {order.paymentProof && <Link href={"/dashboard/orders/" + raw + "/proof"} className="w-fit text-sm font-semibold text-primary" target="_blank">Buka bukti pembayaran</Link>}
    <div className="flex flex-wrap gap-2">
      {order.status === "pending" && <>
        <form action={changeOrder.bind(null, raw, "paid")}><Button>Verifikasi pembayaran</Button></form>
        <form action={changeOrder.bind(null, raw, "failed")}><Button variant="outline">Batalkan pesanan</Button></form>
      </>}
      {order.status === "paid" && <form action={changeOrder.bind(null, raw, "delivered")}><Button>Tandai terkirim</Button></form>}
    </div>
  </section>;
}
