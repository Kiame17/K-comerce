import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { database } from "@/db";
import { orders, products } from "@/db/schema";
import { formatAoa } from "@/lib/format";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { OrderStatusForm } from "./orders/order-status-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel de administração | K-Commerce" };

const statusLabels: Record<string, string> = { pending: "Pendente", confirmed: "Confirmada", processing: "Em preparação", shipped: "Enviada", delivered: "Entregue", cancelled: "Cancelada" };

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const [orderCount, productCount, pendingCount, revenue, latestOrders] = await Promise.all([
    database.select({ count: sql<number>`count(*)` }).from(orders),
    database.select({ count: sql<number>`count(*)` }).from(products),
    database.select({ count: sql<number>`count(*)` }).from(orders).where(sql`${orders.status} = 'pending'`),
    database.select({ total: sql<number>`coalesce(sum(${orders.totalAoa}), 0)` }).from(orders).where(sql`${orders.paymentStatus} = 'paid'`),
    database.select({ id: orders.id, reference: orders.reference, customerName: orders.customerName, totalAoa: orders.totalAoa, status: orders.status, createdAt: orders.createdAt }).from(orders).orderBy(desc(orders.createdAt)).limit(12),
  ]);

  return <main className="mx-auto min-h-screen max-w-7xl px-5 py-8 md:px-8">
    <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
      <div><Link href="/" className="text-xs font-semibold tracking-[.2em] text-blue-300">K-COMMERCE</Link><h1 className="mt-2 text-3xl font-semibold">Painel de administração</h1><p className="mt-1 text-sm text-slate-400">Visão geral da operação da loja.</p></div>
      <div className="flex gap-2"><Link href="/admin/products" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500">Produtos</Link><Link href="/admin/categories" className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">Categorias</Link><form action="/api/admin/logout" method="post"><button className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">Terminar sessão</button></form></div>
    </header>
    <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[["Encomendas", Number(orderCount[0]?.count ?? 0)], ["Produtos", Number(productCount[0]?.count ?? 0)], ["Pendentes", Number(pendingCount[0]?.count ?? 0)], ["Receita recebida", formatAoa(Number(revenue[0]?.total ?? 0))]].map(([label, value]) => <article key={String(label)} className="glass rounded-2xl p-5"><p className="text-sm text-slate-400">{label}</p><p className="mt-3 text-2xl font-semibold">{value}</p></article>)}
    </section>
    <section className="glass overflow-hidden rounded-2xl">
      <div className="border-b border-white/10 px-5 py-4"><h2 className="font-semibold">Encomendas recentes</h2><p className="mt-1 text-xs text-slate-400">Actualiza o estado de cada encomenda directamente nesta tabela.</p></div>
      {latestOrders.length === 0 ? <p className="p-8 text-center text-sm text-slate-400">Ainda não existem encomendas.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="text-xs text-slate-400"><tr><th className="px-5 py-3">Referência</th><th className="px-5 py-3">Cliente</th><th className="px-5 py-3">Data</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Estado</th><th className="px-5 py-3">Actualizar</th></tr></thead><tbody>{latestOrders.map((order) => <tr key={order.id} className="border-t border-white/5"><td className="px-5 py-4 font-medium text-blue-300">{order.reference}</td><td className="px-5 py-4">{order.customerName}</td><td className="px-5 py-4 text-slate-400">{order.createdAt.toLocaleDateString("pt-AO")}</td><td className="px-5 py-4">{formatAoa(order.totalAoa)}</td><td className="px-5 py-4">{statusLabels[order.status] ?? order.status}</td><td className="px-5 py-3"><OrderStatusForm orderId={order.id} currentStatus={order.status} /></td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
