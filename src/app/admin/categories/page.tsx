import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { database } from "@/db";
import { categories } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { CategoryManager } from "./category-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Categorias | Administração K-Commerce" };

export default async function AdminCategoriesPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const rows = await database.select({ id: categories.id, name: categories.name, slug: categories.slug, description: categories.description }).from(categories).orderBy(asc(categories.name));
  return <main className="mx-auto min-h-screen max-w-5xl px-5 py-8 md:px-8"><header className="mb-8"><a href="/admin" className="text-xs tracking-[.2em] text-blue-300">← PAINEL</a><h1 className="mt-2 text-3xl font-semibold">Gestão de categorias</h1></header><CategoryManager categories={rows}/></main>;
}
