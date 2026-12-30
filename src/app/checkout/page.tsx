"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, LoaderCircle, ShoppingBag } from "lucide-react";
import { useCart } from "@/features/cart/cart-provider";
import { formatAoa } from "@/lib/format";

type OrderResponse = { reference: string; totalAoa: number };

export default function CheckoutPage() {
  const { items, hydrated, itemCount, subtotalAoa, clearCart } = useCart();
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderResponse | null>(null);

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!items.length || status === "submitting") return;
    setStatus("submitting");
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.get("customerName"),
          customerEmail: form.get("customerEmail"),
          customerPhone: form.get("customerPhone"),
          deliveryAddress: form.get("deliveryAddress"),
          notes: form.get("notes"),
          items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        }),
      });
      const result = await response.json() as OrderResponse & { error?: string };
      if (!response.ok) throw new Error(result.error || "Não foi possível registar a encomenda.");
      setOrder(result);
      clearCart();
      setStatus("success");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ocorreu um erro inesperado.");
      setStatus("idle");
    }
  }

  if (!hydrated) return <main className="mx-auto max-w-3xl px-5 py-20 text-center text-slate-400">A carregar o checkout...</main>;

  return <main className="mx-auto min-h-screen max-w-[1000px] px-5 pb-16 sm:px-8">
    <header className="flex h-20 items-center justify-between border-b border-white/[0.06]"><Link href="/" className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-blue-500 font-black">K</span><span className="text-lg font-semibold">K<span className="text-blue-400">-</span>Commerce</span></Link><Link href="/cart" className="text-sm text-slate-400 hover:text-white">Voltar ao carrinho</Link></header>
    {status === "success" && order ? <section className="glass mx-auto mt-16 max-w-xl rounded-3xl p-8 text-center sm:p-12"><span className="mx-auto grid size-16 place-items-center rounded-2xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-300"><CheckCircle2 className="size-8"/></span><p className="mt-6 text-xs font-semibold tracking-[.2em] text-emerald-300">ENCOMENDA REGISTADA</p><h1 className="mt-3 text-3xl font-semibold">Obrigado pela tua compra.</h1><p className="mt-4 text-sm leading-6 text-slate-400">A tua encomenda foi registada com sucesso. Guarda a referência abaixo para acompanhamento.</p><div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-xs text-slate-500">Referência</p><p className="mt-1 font-mono text-lg font-semibold text-blue-200">{order.reference}</p><p className="mt-3 text-sm text-slate-300">Total: {formatAoa(order.totalAoa)}</p><p className="mt-2 text-xs text-slate-500">Pagamento na entrega · Estado: pendente</p></div><Link href="/products" className="mt-7 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500">Continuar a explorar</Link></section> : !items.length ? <section className="glass mx-auto mt-16 max-w-xl rounded-3xl p-10 text-center"><ShoppingBag className="mx-auto size-8 text-blue-300"/><h1 className="mt-4 text-2xl font-semibold">O carrinho está vazio</h1><p className="mt-2 text-sm text-slate-400">Adiciona produtos antes de avançar para o checkout.</p><Link href="/products" className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold">Ver produtos</Link></section> : <><section className="py-10"><p className="text-xs font-semibold tracking-[.22em] text-blue-300">FINALIZAR COMPRA</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">Dados de entrega</h1><p className="mt-3 text-sm text-slate-400">Preenche os teus dados para registar a encomenda.</p></section><div className="grid gap-7 lg:grid-cols-[1fr_340px]"><form onSubmit={submitOrder} className="glass space-y-5 rounded-2xl p-5 sm:p-7"><div><label htmlFor="customerName" className="mb-2 block text-sm font-medium">Nome completo</label><input id="customerName" name="customerName" required minLength={3} maxLength={160} autoComplete="name" className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none focus:border-blue-400" placeholder="O teu nome"/></div><div className="grid gap-5 sm:grid-cols-2"><div><label htmlFor="customerEmail" className="mb-2 block text-sm font-medium">E-mail</label><input id="customerEmail" name="customerEmail" type="email" required maxLength={255} autoComplete="email" className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none focus:border-blue-400" placeholder="nome@email.com"/></div><div><label htmlFor="customerPhone" className="mb-2 block text-sm font-medium">Telefone</label><input id="customerPhone" name="customerPhone" type="tel" required minLength={7} maxLength={40} autoComplete="tel" className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none focus:border-blue-400" placeholder="+244 9XX XXX XXX"/></div></div><div><label htmlFor="deliveryAddress" className="mb-2 block text-sm font-medium">Endereço de entrega</label><textarea id="deliveryAddress" name="deliveryAddress" required minLength={8} maxLength={1000} rows={3} autoComplete="street-address" className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none focus:border-blue-400" placeholder="Província, município, bairro, rua e referência"/></div><div><label htmlFor="notes" className="mb-2 block text-sm font-medium">Observações <span className="text-slate-500">(opcional)</span></label><textarea id="notes" name="notes" maxLength={1000} rows={2} className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm outline-none focus:border-blue-400" placeholder="Informações adicionais para a entrega"/></div><div className="rounded-xl border border-blue-400/15 bg-blue-500/[0.06] p-4"><p className="text-sm font-semibold text-blue-200">Pagamento na entrega</p><p className="mt-1 text-xs leading-5 text-slate-400">O pagamento será efectuado quando receberes a encomenda. Não será cobrado qualquer valor online neste checkout.</p></div>{error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}<button type="submit" disabled={status === "submitting"} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60">{status === "submitting" && <LoaderCircle className="size-4 animate-spin"/>}{status === "submitting" ? "A registar encomenda..." : "Confirmar encomenda"}</button></form><aside className="glass h-fit rounded-2xl p-5"><h2 className="text-lg font-semibold">Resumo da encomenda</h2><div className="mt-5 space-y-3">{items.map((item) => <div key={item.id} className="flex justify-between gap-3 text-sm"><span className="text-slate-400">{item.name} × {item.quantity}</span><span className="shrink-0">{formatAoa(item.priceAoa * item.quantity)}</span></div>)}</div><div className="my-5 border-t border-white/10"/><div className="flex justify-between text-sm text-slate-400"><span>Artigos</span><span>{itemCount}</span></div><div className="mt-3 flex justify-between text-sm text-slate-400"><span>Entrega</span><span>A combinar</span></div><div className="mt-5 flex justify-between gap-3"><span className="font-semibold">Subtotal</span><span className="text-xl font-semibold">{formatAoa(subtotalAoa)}</span></div><p className="mt-3 text-xs leading-5 text-slate-500">A taxa de entrega será acordada antes da expedição. O total registado não inclui taxa de entrega.</p></aside></div></>}
    <Link href="/cart" className="mt-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft className="size-4"/> Voltar ao carrinho</Link>
  </main>;
}
