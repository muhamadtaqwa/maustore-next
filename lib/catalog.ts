import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

const select = {
  id: true, name: true, slug: true, description: true, image: true,
  categories: { where: { category: { isActive: true } }, select: { category: { select: { name: true, slug: true } } } },
  variants: {
    where: { isActive: true },
    orderBy: [{ price: "asc" }, { id: "asc" }],
    select: { id: true, name: true, duration: true, accountType: true, price: true, stock: true },
  },
} satisfies Prisma.ProductSelect;

export const CATALOG_PAGE_SIZE = 20;

const fetchCachedCategories = unstable_cache(
  async () => db().category.findMany({
    where: { isActive: true },
    select: { name: true, slug: true },
    orderBy: { name: "asc" },
  }),
  ["active-categories"],
  { tags: ["categories"], revalidate: 300 },
);

export const activeCategories = cache(async () => {
  if (!process.env.DATABASE_URL) return [];
  try {
    return await fetchCachedCategories();
  } catch {
    return [];
  }
});

export async function catalog(search: string, category: string, page = 1) {
  if (!process.env.DATABASE_URL) return { products: [], categories: [], hasMore: false, configured: false };
  const safePage = Number.isInteger(page) && page >= 1 && page <= 10000 ? page : 1;

  const [rows, categories] = await Promise.all([
    db().product.findMany({
      where: {
        isActive: true,
        ...(search && { OR: [{ name: { contains: search } }, { description: { contains: search } }] }),
        ...(category && { categories: { some: { category: { slug: category, isActive: true } } } }),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (safePage - 1) * CATALOG_PAGE_SIZE,
      take: CATALOG_PAGE_SIZE + 1,
      select,
    }),
    activeCategories(),
  ]);
  return {
    products: rows.slice(0, CATALOG_PAGE_SIZE),
    hasMore: rows.length > CATALOG_PAGE_SIZE,
    categories,
    configured: true,
  };
}

export async function productBySlug(slug: string) {
  if (!process.env.DATABASE_URL) return null;
  return db().product.findFirst({ where: { slug, isActive: true }, select });
}

export function productImage(image: string | null) {
  if (!image) return null;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("//") || image.includes("\\") || image.split("/").includes("..")) return null;
  if (image.startsWith("/")) return image;
  return image.startsWith("storage/") ? "/" + image : "/storage/" + image;
}
