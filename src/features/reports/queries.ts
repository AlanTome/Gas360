import { and, desc, eq, gte, lte, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { expenses, paymentMethods, products, saleItems, salePayments, sales } from "@/db/schema";

export async function getSalesByProduct(startDate: string, endDate: string) {
  return db
    .select({
      productId: products.id,
      productName: products.name,
      quantity: sql<number>`sum(${saleItems.quantity})`.mapWith(Number),
      revenue: sql<number>`sum(${saleItems.quantity} * ${saleItems.unitPrice})`.mapWith(Number),
    })
    .from(saleItems)
    .innerJoin(sales, eq(saleItems.saleId, sales.id))
    .innerJoin(products, eq(saleItems.productId, products.id))
    .where(
      and(eq(sales.status, "completed"), gte(sales.soldAt, startDate), lte(sales.soldAt, endDate)),
    )
    .groupBy(products.id)
    .orderBy(desc(sql`sum(${saleItems.quantity})`));
}

export async function getSalesByPaymentMethod(startDate: string, endDate: string) {
  return db
    .select({
      paymentMethodId: paymentMethods.id,
      paymentMethodName: paymentMethods.name,
      total: sql<number>`sum(${salePayments.amount})`.mapWith(Number),
    })
    .from(salePayments)
    .innerJoin(sales, eq(salePayments.saleId, sales.id))
    .innerJoin(paymentMethods, eq(salePayments.paymentMethodId, paymentMethods.id))
    .where(
      and(eq(sales.status, "completed"), gte(sales.soldAt, startDate), lte(sales.soldAt, endDate)),
    )
    .groupBy(paymentMethods.id)
    .orderBy(desc(sql`sum(${salePayments.amount})`));
}

export async function getExpensesInRange(startDate: string, endDate: string) {
  return db
    .select()
    .from(expenses)
    .where(
      and(
        eq(expenses.active, true),
        gte(expenses.expenseDate, startDate),
        lte(expenses.expenseDate, endDate),
      ),
    )
    .orderBy(desc(expenses.expenseDate));
}
