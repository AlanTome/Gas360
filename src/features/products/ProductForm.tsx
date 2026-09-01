"use client";

import { useActionState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";

import type { ProductFormState } from "@/server/features/products/product.actions";

type ProductFormProduct = {
  name: string;
  sku: string | null;
  unit: string;
  salePrice: string;
  costPrice: string | null;
};

type ProductFormProps = {
  action: (state: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  product?: ProductFormProduct;
  submitLabel: string;
  onSuccess?: () => void;
};

const initialState: ProductFormState = {};

export function ProductForm({ action, product, submitLabel, onSuccess }: ProductFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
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
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={product?.name} placeholder="Botijão P13" />
        {state.errors?.name && (
          <p className="text-sm text-destructive">{state.errors.name[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="sku">Código (opcional)</Label>
        <Input id="sku" name="sku" defaultValue={product?.sku ?? ""} />
        {state.errors?.sku && <p className="text-sm text-destructive">{state.errors.sku[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="unit">Unidade</Label>
        <Input id="unit" name="unit" defaultValue={product?.unit ?? "unidade"} />
        {state.errors?.unit && <p className="text-sm text-destructive">{state.errors.unit[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="salePrice">Preço de venda (R$)</Label>
        <Input
          id="salePrice"
          name="salePrice"
          inputMode="decimal"
          defaultValue={product?.salePrice}
          placeholder="120.00"
        />
        {state.errors?.salePrice && (
          <p className="text-sm text-destructive">{state.errors.salePrice[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="costPrice">Custo (opcional, R$)</Label>
        <Input
          id="costPrice"
          name="costPrice"
          inputMode="decimal"
          defaultValue={product?.costPrice ?? ""}
          placeholder="85.00"
        />
        {state.errors?.costPrice && (
          <p className="text-sm text-destructive">{state.errors.costPrice[0]}</p>
        )}
      </div>

      {!product && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="initialQuantity">Quantidade inicial em estoque (opcional)</Label>
          <Input id="initialQuantity" name="initialQuantity" inputMode="numeric" placeholder="0" />
          {state.errors?.initialQuantity && (
            <p className="text-sm text-destructive">{state.errors.initialQuantity[0]}</p>
          )}
        </div>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : submitLabel}
      </Button>
    </form>
  );
}
