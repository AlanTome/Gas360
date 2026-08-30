import { desc, eq, ilike, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { inventoryMovements, products, users } from "@/db/schema";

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
