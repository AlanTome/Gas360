"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactElement } from "react";
import { toast } from "sonner";

import { CustomerForm } from "@/features/customers/CustomerForm";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { createCustomer } from "@/server/features/customers/customer.actions";

type NewCustomerButtonProps = {
  defaultOpen?: boolean;
  trigger?: ReactElement;
};

export function NewCustomerButton({ defaultOpen = false, trigger }: NewCustomerButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);

  function handleSuccess() {
    setOpen(false);
    toast.success("Cliente cadastrado com sucesso!");
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger ?? <Button>Novo cliente</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Novo cliente</SheetTitle>
          <SheetDescription>Cadastre um novo cliente.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <CustomerForm
            key={open ? "open" : "closed"}
            action={createCustomer}
            submitLabel="Cadastrar cliente"
            onSuccess={handleSuccess}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
