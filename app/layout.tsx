import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  BadgeCheck,
  MessageCircle,
  QrCode,
  ReceiptText,
  Search,
  ShoppingBag,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { activeCategories } from "@/lib/catalog";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "MauStore", template: "%s | MauStore" },
  description: "Toko produk digital MauStore — transaksi mudah dengan QRIS.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const categories = await activeCategories();
  const waDigits = (process.env.QRIS_WHATSAPP_NUMBER || "").replace(/\D/g, "").replace(/^08/, "628");

  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased">
        {/* Top utility bar */}
        <div className="border-b border-border bg-muted text-xs text-muted-foreground">
          <div className="shell flex min-h-9 flex-wrap items-center justify-between gap-2 py-1.5">
            <p>Selamat datang di <span className="font-semibold text-foreground">MauStore</span> — Produk Digital Instan</p>
            <div className="hidden items-center gap-4 sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <QrCode size={13} className="text-primary" aria-hidden /> Bayar via QRIS
              </span>
              <span className="h-3 w-px bg-border" aria-hidden />
              <Link href="/cek-pesanan" className="inline-flex items-center gap-1.5 hover:text-primary">
                <ReceiptText size={13} className="text-primary" aria-hidden /> Lacak Pesanan
              </Link>
              <span className="h-3 w-px bg-border" aria-hidden />
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck size={13} className="text-primary" aria-hidden /> Garansi Sesuai Varian
              </span>
            </div>
          </div>
        </div>

        {/* Main header */}
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
          <div className="shell flex min-h-[72px] flex-wrap items-center justify-between gap-3 py-3 sm:flex-nowrap sm:gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2.5 text-xl font-extrabold tracking-tight text-primary">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface text-primary">
                <ShoppingBag size={22} aria-hidden />
              </span>
              <span>MauStore</span>
            </Link>

            <form
              action="/produk"
              className="order-3 flex w-full max-w-xl items-center rounded-xl border border-transparent bg-surface px-3.5 transition focus-within:border-primary/40 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/15 sm:order-2"
            >
              <Search size={18} className="shrink-0 text-primary" aria-hidden />
              <label className="sr-only" htmlFor="header-search">Cari produk digital</label>
              <input
                id="header-search"
                name="q"
                type="search"
                placeholder="Cari Netflix, Canva, Spotify, VPN…"
                className="h-11 w-full bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </form>

            <nav aria-label="Navigasi utama" className="order-2 flex shrink-0 items-center gap-3 text-sm font-semibold sm:order-3 sm:gap-5">
              <Link href="/cek-pesanan" className="inline-flex items-center gap-1.5 text-foreground transition hover:text-primary">
                <ReceiptText size={18} className="text-primary" aria-hidden />
                <span className="hidden md:inline">Cek Pesanan</span>
              </Link>
              <span className="hidden h-5 w-px bg-border sm:block" aria-hidden />
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-foreground transition hover:text-primary">
                <UserRound size={18} className="text-primary" aria-hidden />
                <span className="hidden md:inline">Admin</span>
              </Link>
            </nav>
          </div>
        </header>

        <main className="shell flex-1 py-6 sm:py-8">{children}</main>

        {/* Blue MegaMart-inspired footer */}
        <footer className="relative mt-12 overflow-hidden bg-primary text-white">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
          <div aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-52 w-52 rounded-full border border-white/15" />

          <div className="shell relative z-10 grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-4">
              <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight text-white">
                <ShoppingBag size={26} aria-hidden /> MauStore
              </Link>
              <p className="max-w-xs text-sm text-sky-100">
                Toko produk digital pilihan dengan harga transparan, kode unik QRIS otomatis, dan verifikasi aman.
              </p>
              <div className="space-y-2 pt-1 text-sm">
                <p className="font-bold">Hubungi Kami</p>
                {waDigits ? (
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sky-100 transition hover:text-white"
                  >
                    <MessageCircle size={16} aria-hidden /> WhatsApp +{waDigits}
                  </a>
                ) : (
                  <p className="inline-flex items-center gap-2 text-sky-100">
                    <MessageCircle size={16} aria-hidden /> Konfirmasi via halaman pesanan
                  </p>
                )}
                <p className="flex items-center gap-2 text-sky-100">
                  <ShieldCheck size={16} aria-hidden /> Pengiriman terverifikasi invoice + WA
                </p>
              </div>
            </div>

            <div>
              <h2 className="mb-4 inline-block border-b-2 border-white pb-1.5 text-base font-bold">
                Kategori Populer
              </h2>
              <ul className="space-y-2.5 text-sm text-sky-100">
                <li>
                  <Link href="/produk" className="transition hover:text-white hover:underline">
                    Semua Produk
                  </Link>
                </li>
                {categories.slice(0, 6).map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/produk?kategori=${encodeURIComponent(cat.slug)}`}
                      className="transition hover:text-white hover:underline"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-4 inline-block border-b-2 border-white pb-1.5 text-base font-bold">
                Layanan Pelanggan
              </h2>
              <ul className="space-y-2.5 text-sm text-sky-100">
                <li>
                  <Link href="/produk" className="transition hover:text-white hover:underline">
                    Katalog Produk
                  </Link>
                </li>
                <li>
                  <Link href="/cek-pesanan" className="transition hover:text-white hover:underline">
                    Cek Status Pesanan
                  </Link>
                </li>
                <li>
                  <Link href="/cek-pesanan" className="transition hover:text-white hover:underline">
                    Ambil Produk Digital
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="transition hover:text-white hover:underline">
                    Dashboard Admin
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/20">
            <div className="shell py-4 text-center text-xs text-sky-100">
              © {new Date().getFullYear()} MauStore. Seluruh hak cipta dilindungi.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
