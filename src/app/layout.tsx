import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/features/cart/cart-provider";

export const metadata: Metadata = {
  title: "K-Commerce — Descobre algo extraordinário",
  description: "Uma experiência de comércio online moderna, simples e segura.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt">
      <body><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
