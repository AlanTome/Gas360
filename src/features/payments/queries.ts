import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { paymentMethods } from "@/db/schema";

export async function getActivePaymentMethods() {
  return db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.active, true))
    .orderBy(paymentMethods.name);
}
