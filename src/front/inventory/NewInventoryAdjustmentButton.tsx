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

import { InventoryMovementForm } from "./InventoryMovementForm";

type NewInventoryAdjustmentButtonProduct = {
  id: number;
  name: string;
};

type NewInventoryAdjustmentButtonProps = {
  products: NewInventoryAdjustmentButtonProduct[];
};

export function NewInventoryAdjustmentButton({ products }: NewInventoryAdjustmentButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function handleSuccess() {
    setOpen(false);
    toast.success("Ajuste de estoque registrado com sucesso!");
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button>Novo ajuste</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Novo ajuste de estoque</SheetTitle>
          <SheetDescription>Registre uma entrada ou saída manual de estoque.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <InventoryMovementForm
            key={open ? "open" : "closed"}
            products={products}
            onSuccess={handleSuccess}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
