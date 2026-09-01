"use client";

import { useActionState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";

import { createInventoryAdjustment, type InventoryAdjustmentFormState } from "@/server/features/inventory/inventory.actions";

type InventoryMovementFormProduct = {
  id: number;
  name: string;
};

type InventoryMovementFormProps = {
  products: InventoryMovementFormProduct[];
  onSuccess?: () => void;
};

const initialState: InventoryAdjustmentFormState = {};

export function InventoryMovementForm({ products, onSuccess }: InventoryMovementFormProps) {
  const [state, formAction, isPending] = useActionState(createInventoryAdjustment, initialState);
  useFormErrorToast(state.errors);

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="productId">Produto</Label>
        <Select
          name="productId"
          items={products.map((product) => ({ value: String(product.id), label: product.name }))}
        >
          <SelectTrigger id="productId" className="w-full">
            <SelectValue placeholder="Selecione um produto" />
          </SelectTrigger>
          <SelectContent>
            {products.map((product) => (
              <SelectItem key={product.id} value={String(product.id)}>
                {product.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.errors?.productId && (
          <p className="text-sm text-destructive">{state.errors.productId[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="direction">Direção</Label>
        <Select
          name="direction"
          defaultValue="in"
          items={[
            { value: "in", label: "Entrada" },
            { value: "out", label: "Saída" },
          ]}
        >
          <SelectTrigger id="direction" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="in">Entrada</SelectItem>
            <SelectItem value="out">Saída</SelectItem>
          </SelectContent>
        </Select>
        {state.errors?.direction && (
          <p className="text-sm text-destructive">{state.errors.direction[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="quantity">Quantidade</Label>
        <Input id="quantity" name="quantity" inputMode="numeric" placeholder="1" />
        {state.errors?.quantity && (
          <p className="text-sm text-destructive">{state.errors.quantity[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="reason">Motivo</Label>
        <Input id="reason" name="reason" placeholder="Quebra, contagem, correção..." />
        {state.errors?.reason && (
          <p className="text-sm text-destructive">{state.errors.reason[0]}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : "Registrar ajuste"}
      </Button>
    </form>
  );
}
