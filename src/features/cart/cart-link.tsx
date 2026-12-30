"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "./cart-provider";

export function CartLink() {
  const { itemCount, hydrated } = useCart();
  return <Link href="/cart" aria-label={hydrated ? `Carrinho, ${itemCount} artigos` : "Carrinho"} className="relative inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-100 transition hover:bg-blue-500/20">
    <ShoppingCart className="size-4"/>
    Carrinho
    <span className="grid min-w-5 place-items-center rounded-full bg-blue-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{hydrated ? itemCount : "—"}</span>
  </Link>;
}
