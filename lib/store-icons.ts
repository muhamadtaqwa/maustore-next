import {
  Briefcase,
  Gamepad2,
  Headphones,
  Layers,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Tv,
  Zap,
  type LucideIcon,
} from "lucide-react";

type VisualMeta = {
  icon: LucideIcon;
  bg: string;
  fg: string;
};

export function categoryVisual(slug: string): VisualMeta {
  const s = slug.toLowerCase();
  if (s.includes("stream") || s.includes("film") || s.includes("tv") || s.includes("video")) {
    return { icon: Tv, bg: "bg-sky-50", fg: "text-[#008ECC]" };
  }
  if (s.includes("musik") || s.includes("music") || s.includes("audio")) {
    return { icon: Music, bg: "bg-emerald-50", fg: "text-emerald-600" };
  }
  if (s.includes("produkt") || s.includes("desain") || s.includes("design") || s.includes("kerja")) {
    return { icon: Sparkles, bg: "bg-amber-50", fg: "text-amber-600" };
  }
  if (s.includes("vpn") || s.includes("aman") || s.includes("security")) {
    return { icon: ShieldCheck, bg: "bg-indigo-50", fg: "text-indigo-600" };
  }
  if (s.includes("game") || s.includes("topup") || s.includes("voucher")) {
    return { icon: Gamepad2, bg: "bg-violet-50", fg: "text-violet-600" };
  }
  if (s.includes("office") || s.includes("bisnis")) {
    return { icon: Briefcase, bg: "bg-cyan-50", fg: "text-cyan-700" };
  }
  return { icon: Layers, bg: "bg-surface", fg: "text-primary" };
}

export function productVisual(name: string, slug: string): VisualMeta {
  const key = (name + " " + slug).toLowerCase();
  if (key.includes("netflix")) return { icon: Tv, bg: "bg-red-50", fg: "text-red-600" };
  if (key.includes("spotify")) return { icon: Music, bg: "bg-emerald-50", fg: "text-emerald-600" };
  if (key.includes("youtube")) return { icon: Headphones, bg: "bg-rose-50", fg: "text-rose-600" };
  if (key.includes("canva") || key.includes("capcut") || key.includes("figma")) {
    return { icon: Palette, bg: "bg-sky-50", fg: "text-[#008ECC]" };
  }
  if (key.includes("vpn") || key.includes("nord")) {
    return { icon: ShieldCheck, bg: "bg-indigo-50", fg: "text-indigo-600" };
  }
  if (key.includes("game")) return { icon: Gamepad2, bg: "bg-violet-50", fg: "text-violet-600" };
  return { icon: Zap, bg: "bg-surface", fg: "text-primary" };
}
