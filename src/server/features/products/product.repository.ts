import { desc, eq, ilike, sql } from "drizzle-orm";

import { db, type DbExecutor } from "@/server/db/client";
import { inventoryMovements, products } from "@/server/db/schema";

export async function getProducts() {
  return db.select().from(products).orderBy(desc(products.active), products.name);
}

export async function getActiveProducts() {
  return db
    .select()
    .from(products)
    .where(eq(products.active, true))
    .orderBy(products.name);
}

export async function getProductsWithStock(page: number, pageSize: number, search?: string) {
  const filter = search ? ilike(products.name, `%${search}%`) : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(products)
    .where(filter);

  const items = await db
    .select({
      id: products.id,
      name: products.name,
      sku: products.sku,
      unit: products.unit,
      salePrice: products.salePrice,
      costPrice: products.costPrice,
      active: products.active,
      createdAt: products.createdAt,
      stock: sql<number>`coalesce(sum(${inventoryMovements.quantity}), 0)`.mapWith(Number),
    })
    .from(products)
    .leftJoin(inventoryMovements, eq(inventoryMovements.productId, products.id))
    .where(filter)
    .groupBy(products.id)
    .orderBy(desc(products.active), products.name)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getProductById(id: number) {
  const [product] = await db.select().from(products).where(eq(products.id, id));
  return product;
}

export async function getLowStockProducts(threshold: number) {
  const stockExpr = sql<number>`coalesce(sum(${inventoryMovements.quantity}), 0)`;

  return db
    .select({
      id: products.id,
      name: products.name,
      unit: products.unit,
      stock: stockExpr.mapWith(Number),
    })
    .from(products)
    .leftJoin(inventoryMovements, eq(inventoryMovements.productId, products.id))
    .where(eq(products.active, true))
    .groupBy(products.id)
    .having(sql`${stockExpr} < ${threshold}`)
    .orderBy(stockExpr);
}

type ProductRecordInput = {
  name: string;
  sku: string | null;
  unit: string;
  salePrice: string;
  costPrice: string | null;
};

export async function insertProduct(data: ProductRecordInput, executor: DbExecutor = db) {
  const [inserted] = await executor.insert(products).values(data).returning();
  return inserted;
}

export async function updateProductRecord(id: number, data: ProductRecordInput) {
  await db.update(products).set(data).where(eq(products.id, id));
}

export async function setProductActiveRecord(id: number, active: boolean) {
  await db.update(products).set({ active }).where(eq(products.id, id));
}

export async function insertInitialStockMovement(
  data: { productId: number; quantity: number; userId: number },
  executor: DbExecutor = db,
) {
  await executor.insert(inventoryMovements).values({
    productId: data.productId,
    type: "adjustment",
    quantity: data.quantity,
    reason: "Estoque inicial",
    userId: data.userId,
  });
}
