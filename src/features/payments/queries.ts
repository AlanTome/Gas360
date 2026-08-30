import { desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { paymentMethods } from "@/db/schema";

export async function getPaymentMethods() {
  return db
    .select()
    .from(paymentMethods)
    .orderBy(desc(paymentMethods.active), paymentMethods.name);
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
