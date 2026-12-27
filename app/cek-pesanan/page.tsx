import { ActionForm } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { findOrder } from "@/app/order-actions";

export default function CheckOrderPage() {
  return <section className="panel mx-auto grid max-w-lg gap-5">
    <h1 className="text-3xl font-bold">Cek pesanan</h1>
    <ActionForm action={findOrder} label="Cari pesanan">
      <label className="form-label">Nomor invoice<Input name="invoice" placeholder="INV-YYYYMMDD-…" maxLength={45} required /></label>
    </ActionForm>
  </section>;
}
