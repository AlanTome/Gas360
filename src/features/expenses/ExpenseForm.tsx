"use client";

import { useActionState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";
import { todayDateInputValue } from "@/utils/today-date-input-value";

import type { ExpenseFormState } from "@/server/features/expenses/expense.actions";

type ExpenseFormValues = {
  description: string;
  amount: string;
  expenseDate: string;
};

type ExpenseFormProps = {
  action: (state: ExpenseFormState, formData: FormData) => Promise<ExpenseFormState>;
  expense?: ExpenseFormValues;
  submitLabel: string;
  onSuccess?: () => void;
};

const initialState: ExpenseFormState = {};

export function ExpenseForm({ action, expense, submitLabel, onSuccess }: ExpenseFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  useFormErrorToast(state.errors);

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Descrição</Label>
        <Input
          id="description"
          name="description"
          defaultValue={expense?.description}
          placeholder="Gasolina da moto"
        />
        {state.errors?.description && (
          <p className="text-sm text-destructive">{state.errors.description[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="amount">Valor (R$)</Label>
        <Input
          id="amount"
          name="amount"
          inputMode="decimal"
          defaultValue={expense?.amount}
          placeholder="50.00"
        />
        {state.errors?.amount && (
          <p className="text-sm text-destructive">{state.errors.amount[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="expenseDate">Data</Label>
        <Input
          id="expenseDate"
          name="expenseDate"
          type="date"
          defaultValue={expense?.expenseDate ?? todayDateInputValue()}
        />
        {state.errors?.expenseDate && (
          <p className="text-sm text-destructive">{state.errors.expenseDate[0]}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : submitLabel}
      </Button>
    </form>
  );
}
