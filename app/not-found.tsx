import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <section className="panel grid max-w-lg gap-4">
    <h1 className="text-2xl font-bold">Halaman tidak ditemukan</h1>
    <Button asChild className="w-fit"><Link href="/produk">Kembali ke katalog</Link></Button>
  </section>;
}
