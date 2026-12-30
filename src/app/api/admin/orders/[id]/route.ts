import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

const schema = z.object({ status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Encomenda inválida." }, { status: 400 });
    const body = schema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
    const [updated] = await database.update(orders).set({ status: body.data.status, updatedAt: new Date() }).where(eq(orders.id, Number(id))).returning({ id: orders.id });
    if (!updated) return NextResponse.json({ error: "Encomenda não encontrada." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível actualizar a encomenda." }, { status: 500 });
  }
}
