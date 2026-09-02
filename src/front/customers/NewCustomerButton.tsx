"use client";

import { useState, type ReactElement } from "react";
import { toast } from "sonner";

import { CustomerForm } from "@/front/customers/CustomerForm";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { createCustomer } from "./customer.client";

type NewCustomerButtonProps = {
  defaultOpen?: boolean;
  trigger?: ReactElement;
  onCreated?: () => void;
};

export function NewCustomerButton({ defaultOpen = false, trigger, onCreated }: NewCustomerButtonProps) {
  const [open, setOpen] = useState(defaultOpen);

  function handleSuccess() {
    setOpen(false);
    toast.success("Cliente cadastrado com sucesso!");
    onCreated?.();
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
