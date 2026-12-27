import Link from "next/link";
import { PaymentRefresh } from "@/components/payment-refresh";
import { ActionForm } from "@/components/action-form";
import { DeliveryForm } from "@/components/delivery-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadProof } from "@/app/order-actions";
import { publicOrder } from "@/lib/orders";
import { rupiah } from "@/lib/utils";

export const statusLabels = {
  pending: "Menunggu pembayaran",
  paid: "Dibayar",
  expired: "Kedaluwarsa",
  failed: "Gagal",
  delivered: "Terkirim",
};

const statusBadgeStyles = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  paid: "bg-sky-50 text-[#008ECC] border-sky-200",
  expired: "bg-slate-100 text-slate-600 border-slate-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  delivered: "bg-emerald-50 text-[#249B3E] border-emerald-200",
};

export function Receipt({
  order,
  payment,
}: {
  order: NonNullable<Awaited<ReturnType<typeof publicOrder>>>;
  payment?: boolean;
}) {
  const number = order.invoiceNumber;
  const canPay = order.status === "pending" && (!order.expiredAt || order.expiredAt > new Date());
  const qrisImage = process.env.QRIS_IMAGE_PATH || "/images/qris-placeholder.svg";
  const wa = (process.env.QRIS_WHATSAPP_NUMBER || "").replace(/\D/g, "").replace(/^08/, "628");

  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      {order.status === "pending" && (
        <PaymentRefresh
          invoice={number}
          initialStatus={order.status}
          initialProofUploaded={!!order.paymentProof}
          expiredAt={order.expiredAt ? order.expiredAt.toISOString() : null}
        />
      )}

      <section className="panel grid gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Invoice</p>
            <h1 className="mt-0.5 break-all text-xl font-extrabold text-foreground sm:text-2xl">{number}</h1>
          </div>
          <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeStyles[order.status]}`}>
            {statusLabels[order.status]}
          </span>
        </div>

        <ul className="divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.id.toString()} className="flex justify-between gap-4 py-3 text-sm">
              <span>
                <strong className="font-semibold text-foreground">{item.productName}</strong>
                <span className="block text-xs text-muted-foreground">
                  {item.variantName} × {item.quantity}
                </span>
              </span>
              <span className="shrink-0 font-semibold">{rupiah(item.subtotal.toString())}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3 font-extrabold">
          <span>Total Bayar</span>
          <span className="text-lg text-primary">{rupiah(order.totalAmount.toString())}</span>
        </div>

        {!!order.uniqueCode && (
          <p className="text-xs font-medium text-muted-foreground">
            Total sudah termasuk kode unik <strong className="text-foreground">{order.uniqueCode}</strong> — mohon transfer sesuai nominal tepat.
          </p>
        )}

        {order.expiredAt && canPay && (
          <p className="text-xs font-medium text-muted-foreground">
            Bayar sebelum{" "}
            <strong className="text-foreground">
              {new Intl.DateTimeFormat("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Jakarta",
              }).format(order.expiredAt)}{" "}
              WIB
            </strong>
            .
          </p>
        )}

        {order.paymentProof && (
          <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-success">
            Bukti pembayaran diterima. Menunggu verifikasi admin.
          </p>
        )}

        {canPay && !payment && (
          <Button asChild className="w-fit">
            <Link href={"/checkout/" + number + "/payment"}>Lihat Pembayaran QRIS</Link>
          </Button>
        )}
      </section>

      {canPay && payment && (
        <section className="panel grid gap-4">
          <div className="section-head">
            <h2 className="section-title">
              Bayar melalui <strong>QRIS</strong>
            </h2>
          </div>
          <div className="mx-auto rounded-2xl border border-border bg-muted p-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- QRIS can be configured with a remote image. */}
            <img src={qrisImage} alt="Kode QRIS MauStore" className="mx-auto w-full max-w-64 rounded-xl border border-border bg-white" />
          </div>
          {!order.paymentProof && (
            <ActionForm action={uploadProof.bind(null, number)} label="Unggah Bukti Pembayaran">
              <label className="form-label">
                Bukti pembayaran (PNG, JPEG, atau WebP, maks. 4 MB)
                <Input name="payment_proof" type="file" accept="image/png,image/jpeg,image/webp" required />
              </label>
            </ActionForm>
          )}
          {wa && (
            <Button asChild variant="outline">
              <a
                href={
                  "https://wa.me/" +
                  wa +
                  "?text=" +
                  encodeURIComponent("Halo, saya ingin mengonfirmasi pembayaran " + number)
                }
              >
                Konfirmasi lewat WhatsApp
              </a>
            </Button>
          )}
        </section>
      )}

      {(order.status === "paid" || order.status === "delivered") && (
        <section className="panel grid gap-4">
          <div className="section-head">
            <h2 className="section-title">
              Produk <strong>Digital</strong>
            </h2>
          </div>
          <DeliveryForm invoice={number} />
        </section>
      )}
    </div>
  );
}
