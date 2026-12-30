import { NextResponse } from "next/server";
import { adminCookie, adminSessionMaxAge, createAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
    const body = await request.json() as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password || email !== process.env.ADMIN_EMAIL?.trim().toLowerCase() || !verifyAdminPassword(password)) {
      return NextResponse.json({ error: "E-mail ou palavra-passe incorrectos." }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set(adminCookie, createAdminSession(email), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: adminSessionMaxAge,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Não foi possível iniciar sessão." }, { status: 400 });
  }
}
