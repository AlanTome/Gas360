import { desc, eq, ilike, sql } from "drizzle-orm";

import { db, type DbExecutor } from "@/server/db/client";
import { inventoryMovements, products, users } from "@/server/db/schema";

export async function getInventoryMovements(page: number, pageSize: number, search?: string) {
  const filter = search ? ilike(products.name, `%${search}%`) : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(inventoryMovements)
    .innerJoin(products, eq(inventoryMovements.productId, products.id))
    .where(filter);

  const items = await db
    .select({
      id: inventoryMovements.id,
      productName: products.name,
      type: inventoryMovements.type,
      quantity: inventoryMovements.quantity,
      reason: inventoryMovements.reason,
      createdAt: inventoryMovements.createdAt,
      userName: users.name,
    })
    .from(inventoryMovements)
    .innerJoin(products, eq(inventoryMovements.productId, products.id))
    .innerJoin(users, eq(inventoryMovements.userId, users.id))
    .where(filter)
    .orderBy(desc(inventoryMovements.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getProductName(productId: number, executor: DbExecutor = db) {
  const [product] = await executor.select({ name: products.name }).from(products).where(eq(products.id, productId));
  return product;
}

export async function insertInventoryAdjustment(
  data: { productId: number; quantity: number; reason: string; userId: number },
  executor: DbExecutor = db,
) {
  await executor.insert(inventoryMovements).values({
    productId: data.productId,
    type: "adjustment",
    quantity: data.quantity,
    reason: data.reason,
    userId: data.userId,
  });
}
