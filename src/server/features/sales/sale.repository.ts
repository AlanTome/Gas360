import { eq, desc, ilike, sql } from "drizzle-orm";

import { db, type DbExecutor } from "@/server/db/client";
import {
  customers,
  inventoryMovements,
  paymentMethods,
  products,
  saleItems,
  salePayments,
  sales,
} from "@/server/db/schema";

function salesListSelect() {
  return db
    .select({
      id: sales.id,
      status: sales.status,
      totalAmount: sales.totalAmount,
      soldAt: sales.soldAt,
      paymentMethodName: paymentMethods.name,
      customerName: customers.name,
    })
    .from(sales)
    .leftJoin(salePayments, eq(salePayments.saleId, sales.id))
    .leftJoin(paymentMethods, eq(paymentMethods.id, salePayments.paymentMethodId))
    .leftJoin(customers, eq(customers.id, sales.customerId))
    .orderBy(desc(sales.soldAt), desc(sales.id));
}

export async function getSales(page: number, pageSize: number, search?: string) {
  const filter = search ? ilike(customers.name, `%${search}%`) : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(sales)
    .leftJoin(customers, eq(customers.id, sales.customerId))
    .where(filter);

  const items = await salesListSelect()
    .where(filter)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getRecentSales(limit: number) {
  return salesListSelect().limit(limit);
}

export async function getSaleById(id: number, executor: DbExecutor = db) {
  const [sale] = await executor.select().from(sales).where(eq(sales.id, id));
  return sale;
}

export async function getSaleItems(saleId: number) {
  return db
    .select({
      id: saleItems.id,
      productName: products.name,
      quantity: saleItems.quantity,
      unitPrice: saleItems.unitPrice,
    })
    .from(saleItems)
    .innerJoin(products, eq(saleItems.productId, products.id))
    .where(eq(saleItems.saleId, saleId));
}

export async function getSalePayment(saleId: number) {
  const [payment] = await db
    .select({
      id: salePayments.id,
      amount: salePayments.amount,
      feeAmount: salePayments.feeAmount,
      paymentMethodName: paymentMethods.name,
    })
    .from(salePayments)
    .innerJoin(paymentMethods, eq(paymentMethods.id, salePayments.paymentMethodId))
    .where(eq(salePayments.saleId, saleId));
  return payment;
}

// --- primitivas usadas pela transação de criação/cancelamento de venda ---

export async function getPaymentMethodById(id: number, executor: DbExecutor = db) {
  const [paymentMethod] = await executor
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.id, id));
  return paymentMethod;
}

export async function getProductStock(productId: number, executor: DbExecutor = db) {
  const [{ stock }] = await executor
    .select({ stock: sql<number>`coalesce(sum(${inventoryMovements.quantity}), 0)`.mapWith(Number) })
    .from(inventoryMovements)
    .where(eq(inventoryMovements.productId, productId));
  return stock;
}

export async function getProductNameAndCost(productId: number, executor: DbExecutor = db) {
  const [product] = await executor
    .select({ name: products.name, costPrice: products.costPrice })
    .from(products)
    .where(eq(products.id, productId));
  return product;
}

type SaleRecordInput = {
  totalAmount: string;
  soldAt: string;
  customerId: number | null;
  userId: number;
};

export async function insertSale(data: SaleRecordInput, executor: DbExecutor = db) {
  const [sale] = await executor.insert(sales).values(data).returning();
  return sale;
}

type SaleItemInput = {
  saleId: number;
  productId: number;
  quantity: number;
  unitPrice: string;
  unitCostAtSale: string | null;
};

export async function insertSaleItem(data: SaleItemInput, executor: DbExecutor = db) {
  await executor.insert(saleItems).values(data);
}

export async function insertSaleInventoryMovement(
  data: { productId: number; quantity: number; saleId: number; userId: number },
  executor: DbExecutor = db,
) {
  await executor.insert(inventoryMovements).values({
    productId: data.productId,
    type: "sale",
    quantity: -data.quantity,
    referenceType: "sale",
    referenceId: data.saleId,
    userId: data.userId,
  });
}

type SalePaymentInput = {
  saleId: number;
  paymentMethodId: number;
  amount: string;
  feeAmount: string | null;
};

export async function insertSalePayment(data: SalePaymentInput, executor: DbExecutor = db) {
  await executor.insert(salePayments).values(data);
}

export async function getSaleItemRecords(saleId: number, executor: DbExecutor = db) {
  return executor.select().from(saleItems).where(eq(saleItems.saleId, saleId));
}

export async function insertSaleReturnMovement(
  data: { productId: number; quantity: number; saleId: number; userId: number },
  executor: DbExecutor = db,
) {
  await executor.insert(inventoryMovements).values({
    productId: data.productId,
    type: "return",
    quantity: data.quantity,
    reason: `Cancelamento da venda #${data.saleId}`,
    referenceType: "sale",
    referenceId: data.saleId,
    userId: data.userId,
  });
}

export async function updateSaleStatus(
  id: number,
  status: "completed" | "cancelled",
  executor: DbExecutor = db,
) {
  await executor.update(sales).set({ status }).where(eq(sales.id, id));
}
