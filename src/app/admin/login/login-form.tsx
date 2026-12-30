"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Falha na autenticação.");
      router.replace("/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível iniciar sessão.");
    } finally {
      setLoading(false);
    }
  }

  return <form onSubmit={submit} className="glass mx-auto w-full max-w-md rounded-3xl p-7">
    <p className="mb-2 text-sm font-medium text-blue-300">K-COMMERCE / ADMIN</p>
    <h1 className="mb-6 text-2xl font-semibold">Acesso administrativo</h1>
    <label className="mb-2 block text-sm text-slate-300" htmlFor="admin-email">E-mail</label>
    <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mb-4 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none focus:border-blue-500" />
    <label className="mb-2 block text-sm text-slate-300" htmlFor="admin-password">Palavra-passe</label>
    <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mb-4 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none focus:border-blue-500" />
    {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}
    <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50">{loading ? "A autenticar..." : "Entrar no painel"}</button>
  </form>;
}
