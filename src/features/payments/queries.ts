import { desc, eq, ilike, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { paymentMethods } from "@/db/schema";

export async function getPaymentMethods(page: number, pageSize: number, search?: string) {
  const filter = search ? ilike(paymentMethods.name, `%${search}%`) : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(paymentMethods)
    .where(filter);

  const items = await db
    .select()
    .from(paymentMethods)
    .where(filter)
    .orderBy(desc(paymentMethods.active), paymentMethods.name)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getActivePaymentMethods() {
  return db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.active, true))
    .orderBy(paymentMethods.name);
}

export async function getPaymentMethodById(id: number) {
  const [paymentMethod] = await db.select().from(paymentMethods).where(eq(paymentMethods.id, id));
  return paymentMethod;
}
