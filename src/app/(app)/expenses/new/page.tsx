import { createExpense } from "@/features/expenses/actions";
import { ExpenseForm } from "@/features/expenses/ExpenseForm";

export default function NewExpensePage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Nova despesa</h1>
      <ExpenseForm action={createExpense} submitLabel="Cadastrar despesa" />
    </div>
  );
}
