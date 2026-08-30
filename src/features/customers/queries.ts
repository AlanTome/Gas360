import { desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { customers } from "@/db/schema";

export async function getCustomers() {
  return db
    .select()
    .from(customers)
    .orderBy(desc(customers.active), customers.name);
}

export async function getActiveCustomers() {
  return db
    .select()
    .from(customers)
    .where(eq(customers.active, true))
    .orderBy(customers.name);
}

export async function getCustomerById(id: number) {
  const [customer] = await db.select().from(customers).where(eq(customers.id, id));
  return customer;
}
