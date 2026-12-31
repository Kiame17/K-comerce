import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db";
import { products } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

const productSchema = z.object({
  name: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  sku: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(5000),
  categoryId: z.number().int().positive().nullable(),
  priceAoa: z.number().int().positive().max(2_000_000_000),
  compareAtPriceAoa: z.number().int().positive().max(2_000_000_000).nullable(),
  stock: z.number().int().min(0).max(1_000_000),
  imageUrl: z.string().trim().url().max(2000).nullable(),
  featured: z.boolean(),
  active: z.boolean(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Produto inválido." }, { status: 400 });
    const parsed = productSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Verifica os campos do produto.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    if (parsed.data.compareAtPriceAoa !== null && parsed.data.compareAtPriceAoa <= parsed.data.priceAoa) return NextResponse.json({ error: "O preço anterior deve ser superior ao preço actual." }, { status: 400 });
    const [updated] = await database.update(products).set({ ...parsed.data, updatedAt: new Date() }).where(eq(products.id, Number(id))).returning({ id: products.id });
    if (!updated) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível actualizar. Confirma se o SKU e o slug não estão duplicados." }, { status: 409 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Produto inválido." }, { status: 400 });
    const [updated] = await database.update(products).set({ active: false, updatedAt: new Date() }).where(eq(products.id, Number(id))).returning({ id: products.id });
    if (!updated) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível desactivar o produto." }, { status: 500 });
  }
}
