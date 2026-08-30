import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ExpensesTable } from "@/features/expenses/ExpensesTable";
import { getExpenses } from "@/features/expenses/queries";

export default async function ExpensesPage() {
  const expenses = await getExpenses();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Despesas</h1>
        <Button nativeButton={false} render={<Link href="/expenses/new">Nova despesa</Link>} />
      </div>
      <ExpensesTable expenses={expenses} />
    </div>
  );
}
