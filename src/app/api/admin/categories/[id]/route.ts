import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db";
import { categories, products } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(1000).nullable(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Categoria inválida." }, { status: 400 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Dados da categoria inválidos." }, { status: 400 });
    const [updated] = await database.update(categories).set({ ...parsed.data, description: parsed.data.description || null }).where(eq(categories.id, Number(id))).returning({ id: categories.id });
    if (!updated) return NextResponse.json({ error: "Categoria não encontrada." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível actualizar. Confirma se o slug não está duplicado." }, { status: 409 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Categoria inválida." }, { status: 400 });
    const categoryId = Number(id);
    const [usage] = await database.select({ count: sql<number>`count(*)` }).from(products).where(eq(products.categoryId, categoryId));
    if (Number(usage?.count ?? 0) > 0) return NextResponse.json({ error: "Esta categoria ainda está associada a produtos. Reatribui esses produtos antes de eliminar a categoria." }, { status: 409 });
    const [deleted] = await database.delete(categories).where(eq(categories.id, categoryId)).returning({ id: categories.id });
    if (!deleted) return NextResponse.json({ error: "Categoria não encontrada." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível eliminar a categoria." }, { status: 500 });
  }
}
