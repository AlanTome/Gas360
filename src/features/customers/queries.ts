import { desc, eq, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { customers } from "@/db/schema";

export async function getCustomers(page: number, pageSize: number) {
  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(customers);

  const items = await db
    .select()
    .from(customers)
    .orderBy(desc(customers.active), customers.name)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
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
