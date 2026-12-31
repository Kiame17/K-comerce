import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db";
import { categories } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(1000).nullable(),
});

function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const rows = await database.select().from(categories).orderBy(asc(categories.name));
    return NextResponse.json({ categories: rows });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível carregar as categorias." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!checkOrigin(request)) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  try {
    await requireAdmin();
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Dados da categoria inválidos.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    const [created] = await database.insert(categories).values({ ...parsed.data, description: parsed.data.description || null }).returning({ id: categories.id });
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    return NextResponse.json({ error: "Não foi possível criar. Confirma se o slug não está duplicado." }, { status: 409 });
  }
}
