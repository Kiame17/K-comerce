import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db";
import { products } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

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

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Verifica os campos do produto.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    const data = parsed.data;
    if (data.compareAtPriceAoa !== null && data.compareAtPriceAoa <= data.priceAoa) return NextResponse.json({ error: "O preço anterior deve ser superior ao preço actual." }, { status: 400 });
    const [created] = await database.insert(products).values({ ...data, updatedAt: new Date() }).returning({ id: products.id });
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível criar o produto. Confirma se o SKU e o slug ainda não existem." }, { status: 409 });
  }
}
