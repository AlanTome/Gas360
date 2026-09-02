"use client";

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

import { createPaymentMethod } from "./payment-method.client";
import { PaymentMethodForm } from "./PaymentMethodForm";

type NewPaymentMethodButtonProps = {
  onCreated?: () => void;
};

export function NewPaymentMethodButton({ onCreated }: NewPaymentMethodButtonProps = {}) {
  const [open, setOpen] = useState(false);

  function handleSuccess() {
    setOpen(false);
    toast.success("Forma de pagamento cadastrada com sucesso!");
    onCreated?.();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button>Nova forma de pagamento</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Nova forma de pagamento</SheetTitle>
          <SheetDescription>Cadastre uma nova forma de pagamento.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <PaymentMethodForm
            key={open ? "open" : "closed"}
            action={createPaymentMethod}
            submitLabel="Cadastrar"
            onSuccess={handleSuccess}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
