"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, QrCode, ShieldCheck, Zap } from "lucide-react";

const SLIDES = [
  {
    eyebrow: "Belanja Produk Digital Jadi Lebih Mudah",
    title: "LANGGANAN PREMIUM.",
    subtitle: "Pengiriman Cepat • Bayar via QRIS • Aman & Terpercaya",
    ctaLabel: "Lihat Katalog",
    ctaHref: "/produk",
    badge: "PROSES INSTAN",
    cardTitle: "QRIS Otomatis",
    cardSubtitle: "Kode unik & verifikasi cepat",
    icon: QrCode,
    bg: "bg-[#212844]",
    ring: "bg-[#2C3454]",
    accent: "bg-[#008ECC]",
  },
  {
    eyebrow: "Hiburan, Musik, Desain & Keamanan",
    title: "HEMAT & PRAKTIS.",
    subtitle: "Pilih durasi & tipe akun sesuai kebutuhanmu",
    ctaLabel: "Jelajahi Kategori",
    ctaHref: "#kategori",
    badge: "STOK REAL-TIME",
    cardTitle: "Multi Varian",
    cardSubtitle: "Sharing maupun Private",
    icon: Zap,
    bg: "bg-[#19334D]",
    ring: "bg-[#214262]",
    accent: "bg-sky-400",
  },
  {
    eyebrow: "Pantau Transaksi Tanpa Ribet",
    title: "LACAK PESANAN.",
    subtitle: "Ambil produk digital cukup pakai invoice & nomor WhatsApp",
    ctaLabel: "Cek Pesanan",
    ctaHref: "/cek-pesanan",
    badge: "TERLINDUNGI",
    cardTitle: "Akses Privat",
    cardSubtitle: "Invoice + verifikasi WhatsApp",
    icon: ShieldCheck,
    bg: "bg-[#1F2A3E]",
    ring: "bg-[#293852]",
    accent: "bg-emerald-500",
  },
];

export function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[index];
  const Icon = slide.icon;

  return (
    <div
      className="relative px-2 sm:px-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className={`relative overflow-hidden rounded-2xl ${slide.bg} px-6 py-8 text-white transition-colors duration-300 sm:px-12 sm:py-11`}
      >
        <div
          aria-hidden
          className={`pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full ${slide.ring} opacity-80 sm:h-96 sm:w-96`}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full ${slide.ring} opacity-60`}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10`}
        />

        <div className="relative z-10 grid items-center gap-8 md:grid-cols-[1.35fr_0.85fr]">
          <div className="space-y-3 sm:space-y-4">
            <p className="text-sm font-medium text-sky-200 sm:text-lg">{slide.eyebrow}</p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{slide.title}</h1>
            <p className="text-sm font-medium text-slate-200 sm:text-base">{slide.subtitle}</p>
            <div className="pt-2">
              <Link
                href={slide.ctaHref}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                {slide.ctaLabel} <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <div className="flex items-center gap-2 pt-3" role="tablist" aria-label="Slide banner">
              {SLIDES.map((item, i) => (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Slide ${i + 1}: ${item.title}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="hidden justify-center md:flex">
            <div className="relative grid w-64 gap-3 rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
              <span className={`w-fit rounded-full ${slide.accent} px-3 py-1 text-[11px] font-bold tracking-wide text-white`}>
                {slide.badge}
              </span>
              <div className="grid h-24 w-24 place-items-center rounded-2xl bg-white/15 text-white">
                <Icon size={48} strokeWidth={1.7} aria-hidden />
              </div>
              <div>
                <p className="text-xl font-bold">{slide.cardTitle}</p>
                <p className="text-sm text-slate-200">{slide.cardSubtitle}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
        aria-label="Banner sebelumnya"
        className="absolute left-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-border bg-white text-primary shadow-md transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-12 sm:w-12"
      >
        <ChevronLeft size={20} aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
        aria-label="Banner berikutnya"
        className="absolute right-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-border bg-white text-primary shadow-md transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-12 sm:w-12"
      >
        <ChevronRight size={20} aria-hidden />
      </button>
    </div>
  );
}
