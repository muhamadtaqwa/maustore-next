import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { logout } from "@/app/dashboard/actions";
import { requireAdmin } from "@/lib/auth";

const links = [
  ["Dashboard", "/dashboard"], ["Produk", "/dashboard/products"],
  ["Kategori", "/dashboard/categories"], ["Pesanan", "/dashboard/orders"],
  ["Pelanggan", "/dashboard/customers"],
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return <div className="grid gap-6">
    <div className="panel flex flex-wrap items-center justify-between gap-4">
      <nav aria-label="Dashboard" className="flex flex-wrap gap-4 text-sm font-semibold">{links.map(([name, href]) => <Link key={href} href={href} className="hover:text-primary">{name}</Link>)}</nav>
      <form action={logout} className="flex items-center gap-3 text-sm"><span>{user.name}</span><Button variant="outline">Keluar</Button></form>
    </div>
    {children}
  </div>;
}
