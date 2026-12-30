"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";

type Props = {
  product: { id: string; slug: string; name: string; priceAoa: number; stock: number; visual: string };
};

export function AddToCartButton({ product }: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const unavailable = product.stock < 1;

  function handleAdd() {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return <button type="button" onClick={handleAdd} disabled={unavailable} className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-semibold shadow-[0_8px_35px_rgba(37,99,235,.25)] transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
    {added ? <Check className="size-4"/> : <ShoppingBag className="size-4"/>}
    {unavailable ? "Sem stock" : added ? "Adicionado ao carrinho" : "Adicionar ao carrinho"}
  </button>;
}
