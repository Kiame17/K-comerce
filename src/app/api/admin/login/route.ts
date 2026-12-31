import { createHmac } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db";
import { adminLoginAttempts } from "@/db/schema";
import { adminCookie, adminSessionMaxAge, createAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export const runtime = "nodejs";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function attemptKey(request: Request, email: string) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "unknown";
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET is not configured.");
  return createHmac("sha256", secret).update(`${address.toLowerCase()}:${email}`).digest("hex");
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
    const body = await request.json() as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password || email.length > 255 || password.length > 1024) {
      return NextResponse.json({ error: "E-mail ou palavra-passe incorrectos." }, { status: 401 });
    }

    const key = attemptKey(request, email);
    const windowStart = new Date(Date.now() - WINDOW_MS);
    const [attempt] = await database.insert(adminLoginAttempts).values({ key, attempts: 1, windowStartedAt: new Date() })
      .onConflictDoUpdate({
        target: adminLoginAttempts.key,
        set: {
          attempts: sql`CASE WHEN ${adminLoginAttempts.windowStartedAt} < ${windowStart} THEN 1 ELSE ${adminLoginAttempts.attempts} + 1 END`,
          windowStartedAt: sql`CASE WHEN ${adminLoginAttempts.windowStartedAt} < ${windowStart} THEN now() ELSE ${adminLoginAttempts.windowStartedAt} END`,
        },
      }).returning({ attempts: adminLoginAttempts.attempts, windowStartedAt: adminLoginAttempts.windowStartedAt });

    if (attempt.attempts > MAX_ATTEMPTS) {
      const retryAfter = Math.max(1, Math.ceil((attempt.windowStartedAt.getTime() + WINDOW_MS - Date.now()) / 1000));
      return NextResponse.json({ error: "Demasiadas tentativas. Aguarda 15 minutos e tenta novamente." }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
    }

    if (email !== process.env.ADMIN_EMAIL?.trim().toLowerCase() || !verifyAdminPassword(password)) {
      return NextResponse.json({ error: "E-mail ou palavra-passe incorrectos." }, { status: 401 });
    }

    await database.delete(adminLoginAttempts).where(eq(adminLoginAttempts.key, key));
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
