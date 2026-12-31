import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { AdminLoginForm } from "./login-form";

export const metadata = { title: "Acesso administrativo | K-Commerce" };

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) redirect("/admin");
  return <main className="flex min-h-screen items-center justify-center px-5 py-12"><div className="w-full"><Link href="/" className="mb-8 block text-center text-sm text-slate-400 hover:text-white">← Voltar à loja</Link><AdminLoginForm /></div></main>;
}
