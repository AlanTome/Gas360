import { desc, eq, ilike, sql } from "drizzle-orm";

import { db, type DbExecutor } from "@/server/db/client";
import { inventoryMovements, products, purchaseItems, purchases } from "@/server/db/schema";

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

type PurchaseRecordInput = {
  supplierName: string;
  totalCost: string;
  purchasedAt: string;
  userId: number;
};

export async function insertPurchase(data: PurchaseRecordInput, executor: DbExecutor = db) {
  const [inserted] = await executor.insert(purchases).values(data).returning();
  return inserted;
}

type PurchaseItemInput = {
  purchaseId: number;
  productId: number;
  quantity: number;
  unitCost: string;
};

export async function insertPurchaseItem(data: PurchaseItemInput, executor: DbExecutor = db) {
  await executor.insert(purchaseItems).values(data);
}

export async function insertPurchaseInventoryMovement(
  data: { productId: number; quantity: number; purchaseId: number; userId: number },
  executor: DbExecutor = db,
) {
  await executor.insert(inventoryMovements).values({
    productId: data.productId,
    type: "purchase",
    quantity: data.quantity,
    referenceType: "purchase",
    referenceId: data.purchaseId,
    userId: data.userId,
  });
}

export async function updateProductCostPrice(
  productId: number,
  costPrice: string,
  executor: DbExecutor = db,
) {
  await executor.update(products).set({ costPrice }).where(eq(products.id, productId));
}
