"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatAoa } from "@/lib/format";
import { useCart } from "@/features/cart/cart-provider";

export default function CartPage() {
  const { items, hydrated, itemCount, subtotalAoa, setQuantity, removeItem, clearCart } = useCart();

  return <main className="mx-auto min-h-screen max-w-[1100px] px-5 pb-16 sm:px-8">
    <header className="flex h-20 items-center justify-between border-b border-white/[0.06]"><Link href="/" className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-blue-500 font-black">K</span><span className="text-lg font-semibold">K<span className="text-blue-400">-</span>Commerce</span></Link><Link href="/products" className="text-sm text-slate-400 hover:text-white">Continuar a explorar</Link></header>
    <section className="py-12"><p className="text-xs font-semibold tracking-[.22em] text-blue-300">A TUA SELECÇÃO</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">Carrinho de compras</h1><p className="mt-3 text-sm text-slate-400">{hydrated ? `${itemCount} artigo(s) no carrinho` : "A carregar o carrinho..."}</p></section>
    {!hydrated ? <div className="glass rounded-2xl p-10 text-center text-sm text-slate-400">A recuperar os teus produtos...</div> : items.length === 0 ? <div className="glass rounded-2xl p-12 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><ShoppingBag className="size-6"/></span><h2 className="mt-5 text-xl font-semibold">O carrinho está vazio.</h2><p className="mt-2 text-sm text-slate-400">Ainda não adicionaste produtos à tua selecção.</p><Link href="/products" className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500">Explorar produtos</Link></div> : <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="space-y-3">{items.map((item) => <article key={item.id} className="glass flex flex-wrap items-center gap-4 rounded-2xl p-4 sm:flex-nowrap">
        <div className={`grid size-20 shrink-0 place-items-center rounded-xl border border-white/10 bg-gradient-to-br ${item.visual}`}><span className="text-2xl font-bold text-white/80">{item.name.slice(0,1)}</span></div>
        <div className="min-w-0 flex-1"><Link href={`/products/${item.slug}`} className="font-semibold hover:text-blue-200">{item.name}</Link><p className="mt-1 text-sm text-slate-400">{formatAoa(item.priceAoa)}</p><p className="mt-1 text-xs text-slate-500">Máximo disponível: {item.stock}</p></div>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 p-1"><button aria-label={`Diminuir quantidade de ${item.name}`} onClick={() => setQuantity(item.id, item.quantity - 1)} className="grid size-8 place-items-center rounded-lg text-slate-300 hover:bg-white/10"><Minus className="size-3.5"/></button><span className="w-6 text-center text-sm tabular-nums">{item.quantity}</span><button aria-label={`Aumentar quantidade de ${item.name}`} disabled={item.quantity >= item.stock} onClick={() => setQuantity(item.id, item.quantity + 1)} className="grid size-8 place-items-center rounded-lg text-slate-300 hover:bg-white/10 disabled:opacity-30"><Plus className="size-3.5"/></button></div>
        <div className="w-28 text-right"><p className="text-sm font-semibold">{formatAoa(item.priceAoa * item.quantity)}</p><button onClick={() => removeItem(item.id)} className="mt-2 inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200"><Trash2 className="size-3"/> Remover</button></div>
      </article>)}</section>
      <aside className="glass h-fit rounded-2xl p-5"><h2 className="text-lg font-semibold">Resumo</h2><div className="mt-5 flex justify-between text-sm text-slate-400"><span>Artigos</span><span>{itemCount}</span></div><div className="mt-3 flex justify-between text-sm text-slate-400"><span>Subtotal</span><span>{formatAoa(subtotalAoa)}</span></div><div className="my-5 border-t border-white/10"/><div className="flex justify-between gap-3"><span className="font-semibold">Total parcial</span><span className="text-xl font-semibold">{formatAoa(subtotalAoa)}</span></div><p className="mt-3 text-xs leading-5 text-slate-500">A entrega será calculada na fase de checkout.</p><Link href="/checkout" className="mt-6 block w-full rounded-xl bg-blue-600 px-5 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-blue-500">Avançar para checkout</Link><button onClick={clearCart} className="mt-3 w-full rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-400 hover:text-white">Esvaziar carrinho</button></aside>
    </div>}
    <Link href="/products" className="mt-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft className="size-4"/> Voltar ao catálogo</Link>
  </main>;
}
