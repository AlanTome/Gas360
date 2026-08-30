"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { expenses } from "@/db/schema";
import { getCurrentUserId } from "@/lib/current-user";
import { redirectWithToast } from "@/lib/redirect-with-toast";

import { expenseFormSchema } from "./schema";

export type ExpenseFormState = {
  errors?: Record<string, string[]>;
};

export async function createExpense(
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const result = expenseFormSchema.safeParse({
    description: formData.get("description"),
    amount: formData.get("amount"),
    expenseDate: formData.get("expenseDate"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const userId = await getCurrentUserId();

  await db.insert(expenses).values({
    description: result.data.description,
    amount: result.data.amount.toFixed(2),
    expenseDate: result.data.expenseDate,
    userId,
  });

  revalidatePath("/expenses");
  revalidatePath("/finance");
  redirectWithToast("/expenses", "Despesa cadastrada com sucesso!");
}

export async function updateExpense(
  id: number,
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const result = expenseFormSchema.safeParse({
    description: formData.get("description"),
    amount: formData.get("amount"),
    expenseDate: formData.get("expenseDate"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  await db
    .update(expenses)
    .set({
      description: result.data.description,
      amount: result.data.amount.toFixed(2),
      expenseDate: result.data.expenseDate,
    })
    .where(eq(expenses.id, id));

  revalidatePath("/expenses");
  revalidatePath("/finance");
  redirectWithToast("/expenses", "Despesa atualizada com sucesso!");
}

export async function setExpenseActive(id: number, active: boolean): Promise<void> {
  await db.update(expenses).set({ active }).where(eq(expenses.id, id));
  revalidatePath("/expenses");
  revalidatePath("/finance");
}
