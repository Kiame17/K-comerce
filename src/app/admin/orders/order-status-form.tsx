"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const statuses = [
  ["pending", "Pendente"], ["confirmed", "Confirmada"], ["processing", "Em preparação"],
  ["shipped", "Enviada"], ["delivered", "Entregue"], ["cancelled", "Cancelada"],
];

export function OrderStatusForm({ orderId, currentStatus }: { orderId: number; currentStatus: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Não foi possível actualizar.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro inesperado.");
    } finally { setBusy(false); }
  }

  return <div className="flex min-w-44 flex-col gap-2">
    <select aria-label="Estado da encomenda" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-white/10 bg-slate-950 px-2 py-2 text-xs">
      {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
    {status !== currentStatus && <button onClick={save} disabled={busy} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold disabled:opacity-50">{busy ? "A guardar..." : "Guardar estado"}</button>}
    {error && <span className="text-xs text-rose-300">{error}</span>}
  </div>;
}
