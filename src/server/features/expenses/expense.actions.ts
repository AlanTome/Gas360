"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUserId } from "@/server/lib/current-user";

import * as expenseService from "./expense.service";

export type ExpenseFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

export async function createExpense(
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const userId = await getCurrentUserId();
  const result = await expenseService.createExpense(userId, {
    description: formData.get("description"),
    amount: formData.get("amount"),
    expenseDate: formData.get("expenseDate"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/expenses");
  revalidatePath("/finance");
  return { success: true };
}

export async function updateExpense(
  id: number,
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const userId = await getCurrentUserId();
  const result = await expenseService.updateExpense(userId, id, {
    description: formData.get("description"),
    amount: formData.get("amount"),
    expenseDate: formData.get("expenseDate"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/expenses");
  revalidatePath("/finance");
  return { success: true };
}

export async function setExpenseActive(id: number, active: boolean, description: string): Promise<void> {
  await expenseService.setExpenseActive(id, active, description);
  revalidatePath("/expenses");
  revalidatePath("/finance");
}
