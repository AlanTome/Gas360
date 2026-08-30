import { desc, eq, ilike, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { expenses } from "@/db/schema";

export async function getExpenses(page: number, pageSize: number, search?: string) {
  const filter = search ? ilike(expenses.description, `%${search}%`) : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(expenses)
    .where(filter);

  const items = await db
    .select()
    .from(expenses)
    .where(filter)
    .orderBy(desc(expenses.expenseDate), desc(expenses.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getExpenseById(id: number) {
  const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
  return expense;
}
