import Link from "next/link";
import { Receipt } from "lucide-react";

import { formatCurrency } from "@/utils/format-currency";

type ExpensesCardProps = {
  expenses: Array<{ id: number; description: string; amount: string }>;
  total: number;
};

export function ExpensesCard({ expenses, total }: ExpensesCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Despesas do mês</h2>
        <Link href="/expenses" className="text-xs font-medium text-primary hover:underline">
          Ver todas
        </Link>
      </div>
      {expenses.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma despesa registrada este mês.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {expenses.map((expense) => (
              <li key={expense.id} className="flex items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Receipt className="size-4 text-muted-foreground" />
                </div>
                <div className="flex flex-1 items-center justify-between text-sm">
                  <span>{expense.description}</span>
                  <span className="font-medium">{formatCurrency(expense.amount)}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t pt-2 text-sm font-medium">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </>
      )}
    </div>
  );
}
