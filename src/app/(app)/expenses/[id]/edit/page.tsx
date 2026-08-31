import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { updateExpense } from "@/features/expenses/actions";
import { ExpenseForm } from "@/features/expenses/ExpenseForm";
import { getExpenseById } from "@/features/expenses/queries";

type EditExpensePageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditExpensePage({ params }: EditExpensePageProps) {
  const { id } = await params;
  const expenseId = Number(id);
  const expense = Number.isNaN(expenseId) ? undefined : await getExpenseById(expenseId);

  if (!expense) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/expenses" />
        <h1 className="text-2xl font-semibold">Editar despesa</h1>
      </div>
      <ExpenseForm
        action={updateExpense.bind(null, expenseId)}
        expense={expense}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
