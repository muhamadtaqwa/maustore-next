import Link from "next/link";
import { PaymentRefresh } from "@/components/payment-refresh";
import { ActionForm } from "@/components/action-form";
import { DeliveryForm } from "@/components/delivery-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadProof } from "@/app/order-actions";
import { publicOrder } from "@/lib/orders";
import { rupiah } from "@/lib/utils";

export const statusLabels = { pending: "Menunggu pembayaran", paid: "Dibayar", expired: "Kedaluwarsa", failed: "Gagal", delivered: "Terkirim" };

export function Receipt({ order, payment }: { order: NonNullable<Awaited<ReturnType<typeof publicOrder>>>; payment?: boolean }) {
  const number = order.invoiceNumber;
  const canPay = order.status === "pending" && (!order.expiredAt || order.expiredAt > new Date());
  const qrisImage = process.env.QRIS_IMAGE_PATH || "/images/qris-placeholder.svg";
  const wa = (process.env.QRIS_WHATSAPP_NUMBER || "").replace(/\D/g, "").replace(/^08/, "628");
  return <div className="mx-auto grid max-w-2xl gap-5">
    {order.status === "pending" && (
      <PaymentRefresh
        invoice={number}
        initialStatus={order.status}
        initialProofUploaded={!!order.paymentProof}
        expiredAt={order.expiredAt ? order.expiredAt.toISOString() : null}
      />
    )}
    <section className="panel grid gap-4">
      <div><p className="text-sm font-semibold text-primary">{statusLabels[order.status]}</p><h1 className="mt-1 break-all text-2xl font-bold">{number}</h1></div>
      <ul className="divide-y divide-border">{order.items.map((item) => <li key={item.id.toString()} className="flex justify-between gap-4 py-3"><span>{item.productName}<span className="block text-sm text-muted-foreground">{item.variantName} × {item.quantity}</span></span><span className="shrink-0">{rupiah(item.subtotal.toString())}</span></li>)}</ul>
      <div className="flex justify-between gap-3 border-t border-border pt-4 font-bold"><span>Total bayar</span><span>{rupiah(order.totalAmount.toString())}</span></div>
      {!!order.uniqueCode && <p className="text-sm text-muted-foreground">Total sudah termasuk kode unik {order.uniqueCode}.</p>}
      {order.expiredAt && canPay && <p className="text-sm text-muted-foreground">Bayar sebelum {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(order.expiredAt)} WIB.</p>}
      {order.paymentProof && <p className="text-sm font-semibold text-primary">Bukti pembayaran diterima.</p>}
      {canPay && !payment && <Button asChild className="w-fit"><Link href={"/checkout/" + number + "/payment"}>Lihat pembayaran</Link></Button>}
    </section>
    {canPay && payment && <section className="panel grid gap-4">
      <h2 className="text-xl font-bold">Bayar melalui QRIS</h2>
      {/* eslint-disable-next-line @next/next/no-img-element -- QRIS can be configured with a remote image. */}
      <img src={qrisImage} alt="Kode QRIS MauStore" className="mx-auto w-full max-w-64 rounded-lg border border-border" />
      {!order.paymentProof && <ActionForm action={uploadProof.bind(null, number)} label="Unggah bukti">
        <label className="form-label">Bukti pembayaran<Input name="payment_proof" type="file" accept="image/png,image/jpeg,image/webp" required /></label>
      </ActionForm>}
      {wa && <Button asChild variant="outline"><a href={"https://wa.me/" + wa + "?text=" + encodeURIComponent("Halo, saya ingin mengonfirmasi pembayaran " + number)}>Konfirmasi lewat WhatsApp</a></Button>}
    </section>}
    {(order.status === "paid" || order.status === "delivered") && <section className="panel grid gap-4"><h2 className="text-xl font-bold">Produk digital</h2><DeliveryForm invoice={number} /></section>}
  </div>;
}
