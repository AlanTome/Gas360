import { desc, eq, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { expenses } from "@/db/schema";

export async function getExpenses(page: number, pageSize: number) {
  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(expenses);

  const items = await db
    .select()
    .from(expenses)
    .orderBy(desc(expenses.expenseDate), desc(expenses.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getExpenseById(id: number) {
  const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
  return expense;
}
