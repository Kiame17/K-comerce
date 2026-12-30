import { asc, desc, eq } from "drizzle-orm";
import { demoProducts } from "./data";

const visualStyles = [
  "from-blue-500/30 via-indigo-500/15 to-slate-950",
  "from-cyan-400/25 via-blue-500/15 to-slate-950",
  "from-violet-500/25 via-blue-500/10 to-slate-950",
  "from-sky-400/25 via-indigo-500/10 to-slate-950",
];

export async function getStoreProducts() {
  // Keep the storefront usable before the owner configures PostgreSQL locally.
  if (!process.env.DATABASE_URL) return demoProducts;

  const [{ database }, { products, categories }] = await Promise.all([
    import("@/db"),
    import("@/db/schema"),
  ]);

  const rows = await database
    .select({
      id: products.id,
      name: products.name,
      category: categories.name,
      description: products.description,
      priceAoa: products.priceAoa,
      previousPriceAoa: products.compareAtPriceAoa,
      featured: products.featured,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.active, true))
    .orderBy(desc(products.featured), asc(products.name));

  return rows.map((product, index) => ({
    id: String(product.id),
    name: product.name,
    category: product.category ?? "Geral",
    description: product.description,
    priceAoa: product.priceAoa,
    ...(product.previousPriceAoa ? { previousPriceAoa: product.previousPriceAoa } : {}),
    ...(product.featured ? { badge: "DESTAQUE" } : {}),
    visual: visualStyles[index % visualStyles.length],
  }));
}
