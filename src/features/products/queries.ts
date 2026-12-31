import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { demoProducts, productVisuals, type StoreProduct } from "./data";

export type ProductFilters = { q?: string; category?: string; sort?: "featured" | "price-asc" | "price-desc" | "name"; page?: number; perPage?: number };

export async function getStoreProducts() {
  return (await getProductListing({ perPage: 8 })).products;
}

export async function getProductCategories() {
  if (!process.env.DATABASE_URL) return [...new Map(demoProducts.map((item) => [item.categorySlug, { name: item.category, slug: item.categorySlug }])).values()];
  const [{ database }, { categories }] = await Promise.all([import("@/db"), import("@/db/schema")]);
  return database.select({ name: categories.name, slug: categories.slug }).from(categories).orderBy(asc(categories.name));
}

export async function getProductListing(filters: ProductFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const perPage = Math.min(24, Math.max(1, filters.perPage ?? 12));
  const q = filters.q?.trim().toLowerCase() ?? "";
  const category = filters.category ?? "";
  const sort = filters.sort ?? "featured";

  if (!process.env.DATABASE_URL) {
    let items = demoProducts.filter((item) => (!q || [item.name, item.description, item.category].some((value) => value.toLowerCase().includes(q))) && (!category || item.categorySlug === category));
    if (sort === "price-asc") items = [...items].sort((a, b) => a.priceAoa - b.priceAoa);
    else if (sort === "price-desc") items = [...items].sort((a, b) => b.priceAoa - a.priceAoa);
    else if (sort === "name") items = [...items].sort((a, b) => a.name.localeCompare(b.name));
    else items = [...items].sort((a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)));
    return { products: items.slice((page - 1) * perPage, page * perPage), total: items.length, page, perPage, totalPages: Math.max(1, Math.ceil(items.length / perPage)) };
  }

  const [{ database }, { products, categories }] = await Promise.all([import("@/db"), import("@/db/schema")]);
  const conditions = [eq(products.active, true)];
  if (q) conditions.push(or(ilike(products.name, `%${q}%`), ilike(products.description, `%${q}%`))!);
  if (category) conditions.push(eq(categories.slug, category));
  const where = and(...conditions);
  const ordering = sort === "price-asc" ? [asc(products.priceAoa)] : sort === "price-desc" ? [desc(products.priceAoa)] : sort === "name" ? [asc(products.name)] : [desc(products.featured), asc(products.name)];
  const [rows, totals] = await Promise.all([
    database.select({ id: products.id, slug: products.slug, name: products.name, category: categories.name, categorySlug: categories.slug, description: products.description, priceAoa: products.priceAoa, previousPriceAoa: products.compareAtPriceAoa, stock: products.stock, imageUrl: products.imageUrl, featured: products.featured }).from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(where).orderBy(...ordering).limit(perPage).offset((page - 1) * perPage),
    database.select({ count: sql<number>`count(*)` }).from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(where),
  ]);
  const total = Number(totals[0]?.count ?? 0);
  return { products: rows.map(({ previousPriceAoa, ...item }, index) => ({ ...item, id: String(item.id), category: item.category ?? "Geral", categorySlug: item.categorySlug ?? "", ...(previousPriceAoa !== null ? { previousPriceAoa } : {}), ...(item.featured ? { badge: "DESTAQUE" } : {}), visual: productVisuals[index % productVisuals.length] })), total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getProductBySlug(slug: string): Promise<StoreProduct | null> {
  if (!process.env.DATABASE_URL) return demoProducts.find((item) => item.slug === slug) ?? null;
  const [{ database }, { products, categories }] = await Promise.all([import("@/db"), import("@/db/schema")]);
  const rows = await database.select({ id: products.id, slug: products.slug, name: products.name, category: categories.name, categorySlug: categories.slug, description: products.description, priceAoa: products.priceAoa, previousPriceAoa: products.compareAtPriceAoa, stock: products.stock, imageUrl: products.imageUrl, featured: products.featured }).from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(and(eq(products.slug, slug), eq(products.active, true))).limit(1);
  const item = rows[0];
  if (!item) return null;
  const { previousPriceAoa, ...product } = item;
  return { ...product, id: String(item.id), category: item.category ?? "Geral", categorySlug: item.categorySlug ?? "", ...(previousPriceAoa !== null ? { previousPriceAoa } : {}), ...(item.featured ? { badge: "DESTAQUE" } : {}), visual: productVisuals[0] };
}
