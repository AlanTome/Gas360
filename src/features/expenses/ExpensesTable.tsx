import Link from "next/link";

import { ActionButton } from "@/components/action-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

import { setExpenseActive } from "./actions";
import type { getExpenses } from "./queries";

type ExpensesTableProps = {
  expenses: Awaited<ReturnType<typeof getExpenses>>["items"];
  search?: string;
  canManageSensitive: boolean;
};

export function ExpensesTable({ expenses, search, canManageSensitive }: ExpensesTableProps) {
  if (expenses.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhuma despesa encontrada para "${search}".` : "Nenhuma despesa registrada ainda."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead>Valor</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell>
              {new Date(expense.expenseDate).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
            </TableCell>
            <TableCell className="font-medium">{expense.description}</TableCell>
            <TableCell>{formatCurrency(expense.amount)}</TableCell>
            <TableCell>
              <Badge variant={expense.active ? "default" : "secondary"}>
                {expense.active ? "Ativa" : "Inativa"}
              </Badge>
            </TableCell>
            <TableCell className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                nativeButton={false} render={<Link href={`/expenses/${expense.id}/edit`}>Editar</Link>}
              />
              {canManageSensitive &&
                (expense.active ? (
                  <ConfirmActionButton
                    action={setExpenseActive.bind(null, expense.id, false, expense.description)}
                    label="Inativar"
                    title="Inativar esta despesa?"
                    description="A despesa deixa de entrar nos cálculos financeiros do período. Você pode reativar quando quiser."
                    confirmLabel="Inativar"
                    successMessage="Despesa inativada."
                  />
                ) : (
                  <ActionButton
                    action={setExpenseActive.bind(null, expense.id, true, expense.description)}
                    label="Ativar"
                    successMessage="Despesa ativada."
                  />
                ))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
