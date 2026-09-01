import { logAudit } from "@/server/lib/audit";
import { requireActionPermission } from "@/server/lib/require-action-permission";

import * as expenseRepository from "./expense.repository";
import { expenseFormSchema } from "./expense.schema";

export type ExpenseServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

export async function createExpense(userId: number, input: unknown): Promise<ExpenseServiceResult> {
  const result = expenseFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const inserted = await expenseRepository.insertExpense({
    description: result.data.description,
    amount: result.data.amount.toFixed(2),
    expenseDate: result.data.expenseDate,
    userId,
  });

  await logAudit({
    userId,
    action: "create",
    entityType: "expense",
    entityId: inserted.id,
    description: `Despesa "${result.data.description}" cadastrada`,
  });

  return { success: true };
}

export async function updateExpense(
  userId: number,
  id: number,
  input: unknown,
): Promise<ExpenseServiceResult> {
  const result = expenseFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  await expenseRepository.updateExpenseRecord(id, {
    description: result.data.description,
    amount: result.data.amount.toFixed(2),
    expenseDate: result.data.expenseDate,
  });

  await logAudit({
    userId,
    action: "update",
    entityType: "expense",
    entityId: id,
    description: `Despesa "${result.data.description}" atualizada`,
  });

  return { success: true };
}

export async function setExpenseActive(id: number, active: boolean, description: string): Promise<void> {
  const userId = await requireActionPermission("manage_sensitive");
  await expenseRepository.setExpenseActiveRecord(id, active);
  await logAudit({
    userId,
    action: active ? "activate" : "deactivate",
    entityType: "expense",
    entityId: id,
    description: `Despesa "${description}" ${active ? "reativada" : "inativada"}`,
  });
}
