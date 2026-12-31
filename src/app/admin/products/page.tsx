import { asc, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { database } from "@/db";
import { categories, products } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { formatAoa } from "@/lib/format";
import { ProductForm } from "./product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Produtos | Administração K-Commerce" };

export default async function AdminProductsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const [categoryRows, productRows] = await Promise.all([
    database.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
    database.select({ id: products.id, name: products.name, slug: products.slug, sku: products.sku, description: products.description, categoryId: products.categoryId, priceAoa: products.priceAoa, compareAtPriceAoa: products.compareAtPriceAoa, stock: products.stock, imageUrl: products.imageUrl, featured: products.featured, active: products.active }).from(products).orderBy(desc(products.updatedAt)),
  ]);
  return <main className="mx-auto min-h-screen max-w-6xl px-5 py-8 md:px-8">
    <header className="mb-8 flex flex-wrap items-center justify-between gap-3"><div><a href="/admin" className="text-xs tracking-[.2em] text-blue-300">← PAINEL</a><h1 className="mt-2 text-3xl font-semibold">Produtos</h1><p className="mt-1 text-sm text-slate-400">Catálogo, preços, stock e visibilidade da loja.</p></div><div className="flex gap-2"><a href="/admin/categories" className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">Categorias</a><a href="/" className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">Ver loja</a></div></header>
    <div className="mb-8"><ProductForm categories={categoryRows} /></div>
    <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Catálogo actual</h2><span className="text-xs text-slate-400">{productRows.length} produtos</span></div>
    <div className="grid gap-4">{productRows.map((product) => <ProductForm key={product.id} categories={categoryRows} product={product} />)}</div>
    {productRows.length === 0 && <p className="glass rounded-2xl p-8 text-center text-sm text-slate-400">Ainda não existem produtos. Cria o primeiro acima.</p>}
    <p className="mt-6 text-xs text-slate-500">Os produtos desactivados permanecem na base de dados para preservar o histórico das encomendas.</p>
  </main>;
}
