import { BackButton } from "@/components/back-button";
import { createExpense } from "@/features/expenses/actions";
import { ExpenseForm } from "@/features/expenses/ExpenseForm";

export default function NewExpensePage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/expenses" />
        <h1 className="text-2xl font-semibold">Nova despesa</h1>
      </div>
      <ExpenseForm action={createExpense} submitLabel="Cadastrar despesa" />
    </div>
  );
}
