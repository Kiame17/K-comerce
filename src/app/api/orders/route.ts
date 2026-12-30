import { randomUUID } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db";
import { orderItems, orders, products } from "@/db/schema";

export const runtime = "nodejs";

const orderSchema = z.object({
  customerName: z.string().trim().min(3).max(160),
  customerEmail: z.string().trim().email().max(255),
  customerPhone: z.string().trim().min(7).max(40),
  deliveryAddress: z.string().trim().min(8).max(1000),
  notes: z.string().trim().max(1000).optional().default(""),
  items: z.array(z.object({
    productId: z.string().regex(/^\\d+$/),
    quantity: z.number().int().min(1).max(99),
  })).min(1).max(50),
});

export async function POST(request: Request) {
  let input: z.infer<typeof orderSchema>;
  try {
    const body: unknown = await request.json();
    input = orderSchema.parse(body);
  } catch {
    return NextResponse.json({ error: "Os dados enviados são inválidos. Verifica o formulário e tenta novamente." }, { status: 400 });
  }

  const quantities = new Map<string, number>();
  for (const item of input.items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  const productIds = [...quantities.keys()].map(Number);

  try {
    const result = await database.transaction(async (tx) => {
      const lockedProducts = await tx.select({
        id: products.id,
        name: products.name,
        priceAoa: products.priceAoa,
        stock: products.stock,
      }).from(products).where(and(inArray(products.id, productIds), eq(products.active, true))).for("update");

      if (lockedProducts.length !== productIds.length) {
        throw new Error("Um ou mais produtos já não estão disponíveis. Actualiza o carrinho.");
      }

      let subtotalAoa = 0;
      const lines = lockedProducts.map((product) => {
        const quantity = quantities.get(String(product.id)) ?? 0;
        if (quantity < 1 || product.stock < quantity) {
          throw new Error(`Stock insuficiente para: ${product.name}.`);
        }
        const lineTotalAoa = product.priceAoa * quantity;
        if (!Number.isSafeInteger(lineTotalAoa)) throw new Error("O valor da encomenda é inválido.");
        subtotalAoa += lineTotalAoa;
        return { productId: product.id, productName: product.name, unitPriceAoa: product.priceAoa, quantity, lineTotalAoa };
      });
      if (!Number.isSafeInteger(subtotalAoa)) throw new Error("O total da encomenda é inválido.");

      const reference = `KC-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
      const [created] = await tx.insert(orders).values({
        reference,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        deliveryAddress: input.deliveryAddress,
        notes: input.notes || null,
        subtotalAoa,
        deliveryFeeAoa: 0,
        totalAoa: subtotalAoa,
        status: "pending",
        paymentStatus: "pending",
      }).returning({ id: orders.id, reference: orders.reference, totalAoa: orders.totalAoa });

      await tx.insert(orderItems).values(lines.map((line) => ({ ...line, orderId: created.id })));
      for (const line of lines) {
        await tx.update(products).set({
          stock: sql`${products.stock} - ${line.quantity}`,
          updatedAt: new Date(),
        }).where(and(eq(products.id, line.productId), sql`${products.stock} >= ${line.quantity}`));
      }
      return created;
    });

    return NextResponse.json({ reference: result.reference, totalAoa: result.totalAoa }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const known = message.startsWith("Stock insuficiente") || message.startsWith("Um ou mais produtos");
    return NextResponse.json({
      error: known ? message : "Não foi possível registar a encomenda. Tenta novamente.",
    }, { status: known ? 409 : 500 });
  }
}
