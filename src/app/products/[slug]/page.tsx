import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Package } from "lucide-react";
import { getProductBySlug } from "@/features/products/queries";
import { formatAoa } from "@/lib/format";
import { AddToCartButton } from "@/features/cart/add-to-cart-button";
import { CartLink } from "@/features/cart/cart-link";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product ? { title: `${product.name} | K-Commerce`, description: product.description } : { title: "Produto não encontrado | K-Commerce" };
}
export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  return <main className="mx-auto min-h-screen max-w-[1200px] px-5 pb-16 sm:px-8">
    <header className="flex h-20 items-center justify-between border-b border-white/[0.06]"><Link href="/" className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-blue-500 font-black">K</span><span className="text-lg font-semibold">K<span className="text-blue-400">-</span>Commerce</span></Link><CartLink/></header>
    <Link href="/products" className="mt-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft className="size-4"/> Voltar aos produtos</Link>
    <section className="grid gap-8 py-9 md:grid-cols-2 md:items-center">
      <div className={`glass relative grid aspect-square place-items-center overflow-hidden rounded-[2rem] bg-gradient-to-br ${product.visual}`} style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}><div className="absolute size-[65%] rounded-full border border-white/10"/><span className="relative grid size-40 place-items-center rounded-[2.5rem] border border-white/20 bg-white/[0.08] text-6xl font-bold text-white/80 shadow-2xl backdrop-blur-xl sm:size-52">{product.name.slice(0,1)}</span></div>
      <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-blue-300">{product.category}</p><h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">{product.name}</h1><p className="mt-5 text-base leading-7 text-slate-400">{product.description}</p><div className="mt-8 flex flex-wrap items-baseline gap-3"><span className="text-3xl font-semibold">{formatAoa(product.priceAoa)}</span>{product.previousPriceAoa && <span className="text-sm text-slate-500 line-through">{formatAoa(product.previousPriceAoa)}</span>}</div><div className="mt-7 flex items-center gap-2 text-sm text-slate-400"><Package className="size-4 text-blue-300"/>{product.stock > 0 ? `${product.stock} unidade(s) em stock` : "Indisponível"}</div><AddToCartButton product={{ id: product.id, slug: product.slug, name: product.name, priceAoa: product.priceAoa, stock: product.stock, visual: product.visual }}/><div className="mt-8 rounded-2xl border border-blue-400/15 bg-blue-500/[0.06] p-4"><div className="flex items-center gap-2 text-sm font-semibold text-blue-200"><CheckCircle2 className="size-4"/> Produto de demonstração</div><p className="mt-2 text-xs leading-5 text-slate-400">Estamos a preparar a loja para vendas reais. A compra online ainda não está activada.</p></div></div>
    </section>
  </main>;
}
