import { desc, eq, ilike, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { products, purchaseItems, purchases } from "@/db/schema";

export async function getPurchases(page: number, pageSize: number, search?: string) {
  const filter = search ? ilike(purchases.supplierName, `%${search}%`) : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(purchases)
    .where(filter);

  const items = await db
    .select({
      id: purchases.id,
      supplierName: purchases.supplierName,
      purchasedAt: purchases.purchasedAt,
      totalCost: purchases.totalCost,
      itemCount: sql<number>`count(${purchaseItems.id})`.mapWith(Number),
    })
    .from(purchases)
    .leftJoin(purchaseItems, eq(purchaseItems.purchaseId, purchases.id))
    .where(filter)
    .groupBy(purchases.id)
    .orderBy(desc(purchases.purchasedAt), desc(purchases.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getPurchaseById(id: number) {
  const [purchase] = await db.select().from(purchases).where(eq(purchases.id, id));
  return purchase;
}

export async function getPurchaseItems(purchaseId: number) {
  return db
    .select({
      id: purchaseItems.id,
      productName: products.name,
      quantity: purchaseItems.quantity,
      unitCost: purchaseItems.unitCost,
    })
    .from(purchaseItems)
    .innerJoin(products, eq(purchaseItems.productId, products.id))
    .where(eq(purchaseItems.purchaseId, purchaseId));
}
