"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { createExpense } from "@/server/features/expenses/expense.actions";
import { ExpenseForm } from "./ExpenseForm";

type NewExpenseButtonProps = {
  defaultOpen?: boolean;
};

export function NewExpenseButton({ defaultOpen = false }: NewExpenseButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);

  function handleSuccess() {
    setOpen(false);
    toast.success("Despesa cadastrada com sucesso!");
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button>Nova despesa</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Nova despesa</SheetTitle>
          <SheetDescription>Registre uma nova despesa.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <ExpenseForm
            key={open ? "open" : "closed"}
            action={createExpense}
            submitLabel="Cadastrar despesa"
            onSuccess={handleSuccess}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
