"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ActionButton } from "@/components/action-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

import { setExpenseActive, updateExpense } from "./expense.client";
import { ExpenseForm } from "./ExpenseForm";

export type ExpensesTableExpense = {
  id: number;
  description: string;
  amount: string;
  expenseDate: string;
  active: boolean;
};

type ExpensesTableProps = {
  expenses: ExpensesTableExpense[];
  search?: string;
  canManageSensitive: boolean;
  refetch?: () => void;
};

export function ExpensesTable({ expenses, search, canManageSensitive, refetch }: ExpensesTableProps) {
  const [editingExpense, setEditingExpense] = useState<ExpensesTableExpense | null>(null);

  function handleSuccess() {
    setEditingExpense(null);
    toast.success("Despesa atualizada com sucesso!");
    refetch?.();
  }

  if (expenses.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhuma despesa encontrada para "${search}".` : "Nenhuma despesa registrada ainda."}
      </p>
    );
  }

  return (
    <>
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
                <Button variant="outline" size="sm" onClick={() => setEditingExpense(expense)}>
                  Editar
                </Button>
                {canManageSensitive &&
                  (expense.active ? (
                    <ConfirmActionButton
                      action={async () => {
                        await setExpenseActive(expense.id, false, expense.description);
                        refetch?.();
                      }}
                      label="Inativar"
                      title="Inativar esta despesa?"
                      description="A despesa deixa de entrar nos cálculos financeiros do período. Você pode reativar quando quiser."
                      confirmLabel="Inativar"
                      successMessage="Despesa inativada."
                    />
                  ) : (
                    <ActionButton
                      action={async () => {
                        await setExpenseActive(expense.id, true, expense.description);
                        refetch?.();
                      }}
                      label="Ativar"
                      successMessage="Despesa ativada."
                    />
                  ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Sheet
        open={editingExpense !== null}
        onOpenChange={(open) => !open && setEditingExpense(null)}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Editar despesa</SheetTitle>
            <SheetDescription>
              {editingExpense ? `Atualize os dados de "${editingExpense.description}".` : null}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {editingExpense && (
              <ExpenseForm
                key={editingExpense.id}
                action={updateExpense.bind(null, editingExpense.id)}
                expense={editingExpense}
                submitLabel="Salvar alterações"
                onSuccess={handleSuccess}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
