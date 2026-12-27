import { ReceiptText } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { findOrder } from "@/app/order-actions";

export default function CheckOrderPage() {
  return (
    <section className="panel mx-auto grid max-w-lg gap-5">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-surface text-primary">
          <ReceiptText size={22} aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Cek Pesanan</h1>
          <p className="text-sm text-muted-foreground">Masukkan nomor invoice untuk melihat status atau mengambil produk.</p>
        </div>
      </div>
      <ActionForm action={findOrder} label="Cari Pesanan">
        <label className="form-label">
          Nomor Invoice
          <Input name="invoice" placeholder="INV-YYYYMMDD-…" maxLength={45} required />
        </label>
      </ActionForm>
    </section>
  );
}
