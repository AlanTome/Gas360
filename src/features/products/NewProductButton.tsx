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

import { createProduct } from "@/server/features/products/product.actions";
import { ProductForm } from "./ProductForm";

type NewProductButtonProps = {
  defaultOpen?: boolean;
};

export function NewProductButton({ defaultOpen = false }: NewProductButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);

  function handleSuccess() {
    setOpen(false);
    toast.success("Produto cadastrado com sucesso!");
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button>Novo produto</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Novo produto</SheetTitle>
          <SheetDescription>Cadastre um novo produto.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <ProductForm
            key={open ? "open" : "closed"}
            action={createProduct}
            submitLabel="Cadastrar produto"
            onSuccess={handleSuccess}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
