"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = { id: number; name: string };
type Product = { id: number; name: string; slug: string; sku: string; description: string; categoryId: number | null; priceAoa: number; compareAtPriceAoa: number | null; stock: number; imageUrl: string | null; featured: boolean; active: boolean };

const fieldClass = "w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm outline-none focus:border-blue-500";
const empty = { name: "", slug: "", sku: "", description: "", categoryId: "", priceAoa: "", compareAtPriceAoa: "", stock: "0", imageUrl: "", featured: false, active: true };

export function ProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  const router = useRouter();
  const [form, setForm] = useState(product ? {
    name: product.name, slug: product.slug, sku: product.sku, description: product.description,
    categoryId: product.categoryId === null ? "" : String(product.categoryId), priceAoa: String(product.priceAoa),
    compareAtPriceAoa: product.compareAtPriceAoa === null ? "" : String(product.compareAtPriceAoa),
    stock: String(product.stock), imageUrl: product.imageUrl ?? "", featured: product.featured, active: product.active,
  } : empty);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function update<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const payload = {
      ...form,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      priceAoa: Number(form.priceAoa),
      compareAtPriceAoa: form.compareAtPriceAoa ? Number(form.compareAtPriceAoa) : null,
      stock: Number(form.stock),
      imageUrl: form.imageUrl.trim() || null,
    };
    try {
      const response = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
        method: product ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Não foi possível guardar.");
      setMessage(product ? "Produto actualizado." : "Produto criado.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally { setBusy(false); }
  }

  async function deactivate() {
    if (!product || !window.confirm("Desactivar este produto? Deixará de aparecer na loja.")) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Não foi possível desactivar.");
      setMessage("Produto desactivado."); router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="glass rounded-2xl p-4 md:p-5">
    <div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-semibold">{product ? product.name : "Novo produto"}</h3>{product && <span className={product.active ? "text-xs text-emerald-300" : "text-xs text-slate-500"}>{product.active ? "Activo" : "Inactivo"}</span>}</div>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-xs text-slate-400">Nome<input required maxLength={180} className={fieldClass} value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
      <label className="text-xs text-slate-400">Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className={fieldClass} value={form.slug} onChange={(e) => update("slug", e.target.value)} /></label>
      <label className="text-xs text-slate-400">SKU<input required className={fieldClass} value={form.sku} onChange={(e) => update("sku", e.target.value)} /></label>
      <label className="text-xs text-slate-400">Categoria<select className={fieldClass} value={form.categoryId} onChange={(e) => update("categoryId", e.target.value)}><option value="">Sem categoria</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label className="text-xs text-slate-400">Preço actual (AOA)<input required type="number" min="1" step="1" className={fieldClass} value={form.priceAoa} onChange={(e) => update("priceAoa", e.target.value)} /></label>
      <label className="text-xs text-slate-400">Preço anterior (opcional)<input type="number" min="1" step="1" className={fieldClass} value={form.compareAtPriceAoa} onChange={(e) => update("compareAtPriceAoa", e.target.value)} /></label>
      <label className="text-xs text-slate-400">Stock<input required type="number" min="0" step="1" className={fieldClass} value={form.stock} onChange={(e) => update("stock", e.target.value)} /></label>
      <label className="text-xs text-slate-400">URL da imagem<input type="url" className={fieldClass} placeholder="https://" value={form.imageUrl} onChange={(e) => update("imageUrl", e.target.value)} /></label>
    </div>
    <label className="mt-3 block text-xs text-slate-400">Descrição<textarea required rows={3} maxLength={5000} className={fieldClass} value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
    <div className="mt-4 flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={form.featured} onChange={(e) => update("featured", e.target.checked)} /> Destaque</label><label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={(e) => update("active", e.target.checked)} /> Visível na loja</label></div>
    <div className="mt-5 flex flex-wrap items-center gap-3"><button disabled={busy} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50">{busy ? "A guardar..." : product ? "Guardar alterações" : "Criar produto"}</button>{product?.active && <button type="button" disabled={busy} onClick={deactivate} className="rounded-xl border border-rose-400/30 px-4 py-2.5 text-sm text-rose-300 hover:bg-rose-400/10">Desactivar</button>}{message && <span role="status" className="text-xs text-slate-300">{message}</span>}</div>
  </form>;
}
