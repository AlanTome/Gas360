"use client";

import { fetchGraphQL } from "@/front/lib/graphql-client";
import { fromFieldErrorList, type FieldErrorType } from "@/front/lib/field-errors";

export type ExpenseFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

type ExpenseMutationPayload = { success: boolean; errors: FieldErrorType[] | null };

const CREATE_EXPENSE_MUTATION = /* GraphQL */ `
  mutation CreateExpense($input: ExpenseInput!) {
    createExpense(input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const UPDATE_EXPENSE_MUTATION = /* GraphQL */ `
  mutation UpdateExpense($id: Int!, $input: ExpenseInput!) {
    updateExpense(id: $id, input: $input) {
      success
      errors {
        field
        messages
      }
    }
  }
`;

const SET_EXPENSE_ACTIVE_MUTATION = /* GraphQL */ `
  mutation SetExpenseActive($id: Int!, $active: Boolean!, $description: String!) {
    setExpenseActive(id: $id, active: $active, description: $description)
  }
`;

export async function createExpense(
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const data = await fetchGraphQL<{ createExpense: ExpenseMutationPayload }>(CREATE_EXPENSE_MUTATION, {
    input: {
      description: formData.get("description"),
      amount: formData.get("amount"),
      expenseDate: formData.get("expenseDate"),
    },
  });

  if (!data.createExpense.success) {
    return { errors: fromFieldErrorList(data.createExpense.errors) };
  }

  return { success: true };
}

export async function updateExpense(
  id: number,
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const data = await fetchGraphQL<{ updateExpense: ExpenseMutationPayload }>(UPDATE_EXPENSE_MUTATION, {
    id,
    input: {
      description: formData.get("description"),
      amount: formData.get("amount"),
      expenseDate: formData.get("expenseDate"),
    },
  });

  if (!data.updateExpense.success) {
    return { errors: fromFieldErrorList(data.updateExpense.errors) };
  }

  return { success: true };
}

export async function setExpenseActive(id: number, active: boolean, description: string): Promise<void> {
  await fetchGraphQL(SET_EXPENSE_ACTIVE_MUTATION, { id, active, description });
}
