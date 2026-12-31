"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = { id: number; name: string; slug: string; description: string | null };
const inputClass = "w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm outline-none focus:border-blue-500";

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function start(category?: Category) {
    setEditing(category?.id ?? 0);
    setName(category?.name ?? "");
    setSlug(category?.slug ?? "");
    setDescription(category?.description ?? "");
    setMessage("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch(editing ? `/api/admin/categories/${editing}` : "/api/admin/categories", {
        method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description: description.trim() || null }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Não foi possível guardar.");
      setMessage(editing ? "Categoria actualizada." : "Categoria criada.");
      setEditing(null); router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally { setBusy(false); }
  }

  async function remove(category: Category) {
    if (!window.confirm(`Eliminar a categoria "${category.name}"?`)) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Não foi possível eliminar.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally { setBusy(false); }
  }

  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Categorias</h2><p className="mt-1 text-sm text-slate-400">Organiza o catálogo da loja.</p></div><button onClick={() => start()} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500">Nova categoria</button></div>
    {editing !== null && <form onSubmit={save} className="glass rounded-2xl p-5"><h3 className="mb-4 font-semibold">{editing ? "Editar categoria" : "Criar categoria"}</h3><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs text-slate-400">Nome<input required minLength={2} maxLength={100} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} /></label><label className="text-xs text-slate-400">Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} className={inputClass} value={slug} onChange={(e) => setSlug(e.target.value)} /></label></div><label className="mt-3 block text-xs text-slate-400">Descrição<textarea rows={2} maxLength={1000} className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} /></label><div className="mt-4 flex gap-2"><button disabled={busy} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold disabled:opacity-50">{busy ? "A guardar..." : "Guardar"}</button><button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-white/10 px-4 py-2 text-sm">Cancelar</button></div></form>}
    {message && <p role="status" className="text-sm text-amber-200">{message}</p>}
    <div className="grid gap-3">{categories.map((category) => <article key={category.id} className="glass flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"><div><h3 className="font-medium">{category.name}</h3><p className="text-xs text-slate-500">/{category.slug}{category.description ? ` · ${category.description}` : ""}</p></div><div className="flex gap-2"><button disabled={busy} onClick={() => start(category)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Editar</button><button disabled={busy} onClick={() => remove(category)} className="rounded-lg border border-rose-400/20 px-3 py-2 text-xs text-rose-300">Eliminar</button></div></article>)}</div>
    {!categories.length && <p className="glass rounded-xl p-6 text-center text-sm text-slate-400">Ainda não existem categorias.</p>}
  </section>;
}
