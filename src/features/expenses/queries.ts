import { desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { expenses } from "@/db/schema";

export async function getExpenses() {
  return db
    .select()
    .from(expenses)
    .orderBy(desc(expenses.expenseDate), desc(expenses.id));
}

export async function getExpenseById(id: number) {
  const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
  return expense;
}
