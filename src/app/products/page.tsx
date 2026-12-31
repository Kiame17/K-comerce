import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { Search } from "lucide-react";
import { CartLink } from "@/features/cart/cart-link";
import { formatAoa } from "@/lib/format";
import { getProductCategories, getProductListing } from "@/features/products/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Produtos | K-Commerce", description: "Explora o catálogo K-Commerce." };
type SearchParams = Promise<{ q?: string; category?: string; sort?: string; page?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const sort = ["featured", "price-asc", "price-desc", "name"].includes(params.sort ?? "") ? params.sort as "featured" | "price-asc" | "price-desc" | "name" : "featured";
  const page = Math.max(1, Number(params.page) || 1);
  const [result, categories] = await Promise.all([getProductListing({ q: params.q, category: params.category, sort, page }), getProductCategories()]);
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.category) query.set("category", params.category);
  if (sort !== "featured") query.set("sort", sort);
  const pageHref = (value: number) => { const next = new URLSearchParams(query); next.set("page", String(value)); return `/products?${next.toString()}`; };

  return <main className="mx-auto min-h-screen max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
    <header className="flex h-20 items-center justify-between border-b border-white/[0.06]"><Link href="/" className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-blue-500 font-black">K</span><span className="text-lg font-semibold">K<span className="text-blue-400">-</span>Commerce</span></Link><CartLink/></header>
    <section className="py-12"><p className="text-xs font-semibold tracking-[.22em] text-blue-300">CATÁLOGO K</p><h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Explora os produtos.</h1><p className="mt-3 text-sm text-slate-400">Encontra o que procuras na nossa selecção.</p></section>
    <form action="/products" className="glass mb-8 grid gap-3 rounded-2xl p-4 md:grid-cols-[1fr_200px_190px_auto]">
      <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4"><Search className="size-4 shrink-0 text-slate-500"/><input name="q" defaultValue={params.q} placeholder="Pesquisar produtos..." className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-slate-500"/></label>
      <select name="category" defaultValue={params.category ?? ""} className="rounded-xl border border-white/10 bg-slate-900 px-3 text-sm text-slate-200"><option value="">Todas as categorias</option>{categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select>
      <select name="sort" defaultValue={sort} className="rounded-xl border border-white/10 bg-slate-900 px-3 text-sm text-slate-200"><option value="featured">Destaques</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option><option value="name">Nome (A–Z)</option></select>
      <button className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500">Filtrar</button>
    </form>
    <div className="mb-5 flex justify-between text-sm text-slate-400"><span>{result.total} produto(s) encontrado(s)</span><span>Página {result.page} de {result.totalPages}</span></div>
    {result.products.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{result.products.map((product) => <Link key={product.id} href={`/products/${product.slug}`} className="glass group overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:border-blue-400/30">
      <div className={`relative grid aspect-[1.15] place-items-center overflow-hidden bg-gradient-to-br ${product.visual}`} style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}><div className="absolute size-36 rounded-full border border-white/10 transition group-hover:scale-110"/><span className="relative grid size-24 place-items-center rounded-[1.7rem] border border-white/20 bg-white/[0.08] text-3xl font-bold text-white/80 shadow-2xl backdrop-blur-xl">{product.name.slice(0,1)}</span>{product.badge && <span className="absolute left-3 top-3 rounded-full border border-blue-300/20 bg-slate-950/60 px-2.5 py-1 text-[9px] font-semibold tracking-wider text-blue-200">{product.badge}</span>}</div>
      <div className="p-4"><p className="text-[11px] font-medium uppercase tracking-wider text-blue-300/80">{product.category}</p><h2 className="mt-2 font-semibold">{product.name}</h2><p className="mt-1 min-h-10 text-xs leading-5 text-slate-400">{product.description}</p><div className="mt-4 flex items-baseline gap-2"><span className="text-lg font-semibold">{formatAoa(product.priceAoa)}</span>{product.previousPriceAoa && <span className="text-xs text-slate-500 line-through">{formatAoa(product.previousPriceAoa)}</span>}</div></div>
    </Link>)}</div> : <div className="glass rounded-2xl p-12 text-center"><h2 className="text-lg font-semibold">Não encontrámos produtos.</h2><p className="mt-2 text-sm text-slate-400">Experimenta alterar a pesquisa ou os filtros.</p><Link href="/products" className="mt-5 inline-block text-sm font-semibold text-blue-300">Limpar filtros</Link></div>}
    {result.totalPages > 1 && <nav aria-label="Paginação" className="mt-9 flex items-center justify-center gap-3"><Link aria-disabled={page <= 1} className={`rounded-xl border border-white/10 px-4 py-2 text-sm ${page <= 1 ? "pointer-events-none opacity-40" : "hover:border-blue-400/40"}`} href={pageHref(page-1) as Route}>Anterior</Link><span className="text-xs text-slate-500">{page} / {result.totalPages}</span><Link aria-disabled={page >= result.totalPages} className={`rounded-xl border border-white/10 px-4 py-2 text-sm ${page >= result.totalPages ? "pointer-events-none opacity-40" : "hover:border-blue-400/40"}`} href={pageHref(page+1) as Route}>Seguinte</Link></nav>}
    <p className="mt-12 text-center text-xs text-slate-500">Produtos e preços ilustrativos. Ainda não estão disponíveis para compra.</p>
  </main>;
}
