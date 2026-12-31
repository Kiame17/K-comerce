import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import type { Route } from "next";
import { database } from "@/db";
import { categories, products } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { ProductForm } from "./product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Produtos | Administração K-Commerce" };

type SearchParams = Promise<{ q?: string; status?: string; page?: string }>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = ["active", "inactive", "all"].includes(params.status ?? "") ? params.status! : "all";
  const page = Math.max(1, Number(params.page) || 1);
  const perPage = 10;
  const conditions = [];
  if (q) conditions.push(or(ilike(products.name, `%${q}%`), ilike(products.sku, `%${q}%`), ilike(products.slug, `%${q}%`))!);
  if (status === "active") conditions.push(eq(products.active, true));
  if (status === "inactive") conditions.push(eq(products.active, false));
  const where = conditions.length ? and(...conditions) : undefined;
  const [categoryRows, productRows, totalRows] = await Promise.all([
    database.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
    database.select({ id: products.id, name: products.name, slug: products.slug, sku: products.sku, description: products.description, categoryId: products.categoryId, priceAoa: products.priceAoa, compareAtPriceAoa: products.compareAtPriceAoa, stock: products.stock, imageUrl: products.imageUrl, featured: products.featured, active: products.active }).from(products).where(where).orderBy(desc(products.updatedAt)).limit(perPage).offset((page - 1) * perPage),
    database.select({ count: sql<number>`count(*)` }).from(products).where(where),
  ]);
  const total = Number(totalRows[0]?.count ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  function pageHref(nextPage: number) {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (status !== "all") next.set("status", status);
    next.set("page", String(nextPage));
    return `/admin/products?${next.toString()}`;
  }

  return <main className="mx-auto min-h-screen max-w-6xl px-5 py-8 md:px-8">
    <header className="mb-8 flex flex-wrap items-center justify-between gap-3"><div><Link href="/admin" className="text-xs tracking-[.2em] text-blue-300">← PAINEL</Link><h1 className="mt-2 text-3xl font-semibold">Produtos</h1><p className="mt-1 text-sm text-slate-400">Catálogo, preços, stock e visibilidade da loja.</p></div><div className="flex gap-2"><Link href="/admin/categories" className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">Categorias</Link><Link href="/" className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">Ver loja</Link></div></header>
    <div className="mb-8"><ProductForm categories={categoryRows} /></div>
    <form action="/admin/products" className="glass mb-5 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_180px_auto]"><input name="q" defaultValue={q} placeholder="Pesquisar por nome, SKU ou slug..." className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-3 text-sm outline-none focus:border-blue-500"/><select name="status" defaultValue={status} className="rounded-xl border border-white/10 bg-slate-950 px-3 text-sm"><option value="all">Todos os estados</option><option value="active">Activos</option><option value="inactive">Desactivados</option></select><button className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500">Pesquisar</button></form>
    <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Catálogo actual</h2><span className="text-xs text-slate-400">{total} produtos · página {page} de {totalPages}</span></div>
    <div className="grid gap-4">{productRows.map((product) => <ProductForm key={product.id} categories={categoryRows} product={product} />)}</div>
    {productRows.length === 0 && <p className="glass rounded-2xl p-8 text-center text-sm text-slate-400">Nenhum produto corresponde aos filtros.</p>}
    {totalPages > 1 && <nav className="mt-6 flex items-center justify-center gap-3"><Link aria-disabled={page <= 1} className={`rounded-xl border border-white/10 px-4 py-2 text-sm ${page <= 1 ? "pointer-events-none opacity-40" : "hover:border-blue-400/40"}`} href={pageHref(page - 1) as Route}>Anterior</Link><span className="text-xs text-slate-500">{page} / {totalPages}</span><Link aria-disabled={page >= totalPages} className={`rounded-xl border border-white/10 px-4 py-2 text-sm ${page >= totalPages ? "pointer-events-none opacity-40" : "hover:border-blue-400/40"}`} href={pageHref(page + 1) as Route}>Seguinte</Link></nav>}
    <p className="mt-6 text-xs text-slate-500">Os produtos desactivados permanecem na base de dados para preservar o histórico das encomendas.</p>
  </main>;
}
