import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ReceiptText, ShoppingBag } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MauStore", template: "%s | MauStore" },
  description: "Katalog produk digital MauStore.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="flex flex-col">
        <header className="border-b border-border bg-card">
          <nav className="shell flex min-h-16 items-center justify-between gap-3" aria-label="Navigasi utama">
            <Link href="/" className="flex items-center gap-2 font-bold tracking-tight"><ShoppingBag size={21} className="text-primary" /> MauStore</Link>
            <div className="flex items-center gap-3 text-sm font-semibold sm:gap-6">
              <Link href="/produk" className="hover:text-primary">Produk</Link>
              <Link href="/cek-pesanan" className="flex items-center gap-1.5 hover:text-primary"><ReceiptText size={16} aria-hidden /> Cek Pesanan</Link>
            </div>
          </nav>
        </header>
        <main className="shell flex-1 py-8 sm:py-12">{children}</main>
        <footer className="border-t border-border bg-card">
          <div className="shell flex items-center justify-between py-5 text-sm text-muted-foreground"><span>MauStore</span><Link href="/dashboard">Admin</Link></div>
        </footer>
      </body>
    </html>
  );
}
