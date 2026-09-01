import { desc, eq, ilike, sql } from "drizzle-orm";

import { db } from "@/server/db/client";
import { customers } from "@/server/db/schema";

export async function getCustomers(page: number, pageSize: number, search?: string) {
  const filter = search ? ilike(customers.name, `%${search}%`) : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(customers)
    .where(filter);

  const items = await db
    .select()
    .from(customers)
    .where(filter)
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

type CustomerRecordInput = {
  name: string;
  phone: string | null;
  address: string | null;
  cpf: string | null;
};

export async function insertCustomer(data: CustomerRecordInput) {
  const [inserted] = await db.insert(customers).values(data).returning();
  return inserted;
}

export async function updateCustomerRecord(id: number, data: CustomerRecordInput) {
  await db.update(customers).set(data).where(eq(customers.id, id));
}

export async function setCustomerActiveRecord(id: number, active: boolean) {
  await db.update(customers).set({ active }).where(eq(customers.id, id));
}
