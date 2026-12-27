import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { id } from "@/lib/validation";
import { ActionForm } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { removeCategory, saveCategory, saveProduct, saveVariant } from "@/app/dashboard/actions";
import type { ProductVariant } from "@/generated/prisma/client";

const areaClass = "min-h-24 w-full rounded-lg border border-border bg-card px-3 py-2 font-normal focus-visible:outline-primary";

function Details({ value }: { value?: { name: string; slug: string; description: string | null; isActive: boolean } | null }) {
  return <>
    <label className="form-label">Nama<Input name="name" defaultValue={value?.name} maxLength={255} required /></label>
    <label className="form-label">Slug<Input name="slug" defaultValue={value?.slug} maxLength={255} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required /></label>
    <label className="form-label">Deskripsi<textarea name="description" defaultValue={value?.description ?? ""} maxLength={16000} className={areaClass} /></label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={value?.isActive ?? true} /> Aktif</label>
  </>;
}

export async function CategoryEditor({ raw }: { raw?: string }) {
  await requireAdmin();
  const key = id.safeParse(raw);
  if (raw && !key.success) notFound();
  const category = key.success ? await db().category.findUnique({ where: { id: key.data } }) : null;
  if (raw && !category) notFound();

  return <section className="panel grid max-w-xl gap-5">
    <Link href="/dashboard/categories" className="text-sm text-primary">Semua kategori</Link>
    <h1 className="text-2xl font-bold">{raw ? "Ubah kategori" : "Tambah kategori"}</h1>
    <ActionForm action={saveCategory.bind(null, raw ?? null)} label="Simpan kategori"><Details value={category} /></ActionForm>
    {raw && <form action={removeCategory.bind(null, raw)}><Button variant="destructive">Hapus kategori</Button></form>}
  </section>;
}

function VariantEditor({ productId, variant }: { productId: string; variant?: ProductVariant }) {
  return <details className="rounded-xl border border-border p-4">
    <summary className="cursor-pointer font-semibold">{variant?.name ?? "Tambah varian"}</summary>
    <div className="mt-4"><ActionForm action={saveVariant.bind(null, productId, variant?.id.toString() ?? null)} label="Simpan varian">
      <label className="form-label">Nama varian<Input name="name" defaultValue={variant?.name} maxLength={255} required /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="form-label">Durasi<Input name="duration" defaultValue={variant?.duration ?? ""} maxLength={255} /></label>
        <label className="form-label">Jenis akun<Input name="accountType" defaultValue={variant?.accountType ?? ""} maxLength={255} /></label>
        <label className="form-label">Harga<Input name="price" type="number" min="0.01" step="0.01" defaultValue={variant?.price.toString()} required /></label>
        <label className="form-label">Stok<Input name="stock" type="number" min="0" step="1" defaultValue={variant?.stock ?? 0} required /></label>
      </div>
      <label className="form-label">Jenis pengiriman<select name="deliveryType" className="min-h-10 rounded-lg border border-border px-3" defaultValue={variant?.deliveryType ?? "link"}><option value="link">Tautan</option><option value="account">Akun</option></select></label>
      <label className="form-label">Konten pengiriman<textarea name="deliveryContent" placeholder="Pisahkan setiap unit stok dengan === pada baris tersendiri." defaultValue={variant?.deliveryContent ?? ""} className={areaClass} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={variant?.isActive ?? true} /> Aktif</label>
    </ActionForm></div>
  </details>;
}

export async function ProductEditor({ raw }: { raw?: string }) {
  await requireAdmin();
  const key = id.safeParse(raw);
  if (raw && !key.success) notFound();
  const [product, categories] = await Promise.all([
    key.success ? db().product.findUnique({ where: { id: key.data }, include: { categories: true, variants: { orderBy: { id: "asc" } } } }) : null,
    db().category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (raw && !product) notFound();
  const attached = new Set(product?.categories.map((link) => link.categoryId));

  return <div className="grid max-w-3xl gap-5">
    <section className="panel grid gap-5">
      <Link href="/dashboard/products" className="text-sm text-primary">Semua produk</Link>
      <h1 className="text-2xl font-bold">{raw ? "Ubah produk" : "Tambah produk"}</h1>
      <ActionForm action={saveProduct.bind(null, raw ?? null)} label="Simpan produk">
        <Details value={product} />
        <label className="form-label">URL atau path gambar<Input name="image" defaultValue={product?.image ?? ""} maxLength={255} /></label>
        {categories.length > 0 && <fieldset className="flex flex-wrap gap-3"><legend className="mb-2 text-sm font-semibold">Kategori</legend>
          {categories.map((category) => <label className="flex items-center gap-2 text-sm" key={category.id.toString()}>
            <input type="checkbox" name="categories" value={category.id.toString()} defaultChecked={attached.has(category.id)} />{category.name}
          </label>)}
        </fieldset>}
      </ActionForm>
    </section>
    {product && <section className="panel grid gap-3">
      <h2 className="text-xl font-bold">Varian produk</h2>
      {product.variants.map((variant) => <VariantEditor key={variant.id.toString()} productId={product.id.toString()} variant={variant} />)}
      <VariantEditor productId={product.id.toString()} />
    </section>}
  </div>;
}
