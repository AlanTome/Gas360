import { desc, eq, ilike, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { customers, paymentMethods, products, saleItems, salePayments, sales } from "@/db/schema";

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

export async function getSaleById(id: number) {
  const [sale] = await db.select().from(sales).where(eq(sales.id, id));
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
