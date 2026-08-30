import { desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { inventoryMovements, products, users } from "@/db/schema";

export async function getInventoryMovements() {
  return db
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
    .orderBy(desc(inventoryMovements.createdAt));
}
