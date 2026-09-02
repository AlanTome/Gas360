"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";
import { formatCurrency } from "@/utils/format-currency";
import { todayDateInputValue } from "@/utils/today-date-input-value";

import { createPurchase, type PurchaseFormState } from "./purchase.client";

type PurchaseFormItem = {
  productId: number;
  quantity: number;
  unitCost: number;
};

type PurchaseFormProduct = {
  id: number;
  name: string;
};

type PurchaseFormProps = {
  products: PurchaseFormProduct[];
};

type PurchaseFormItemWithName = PurchaseFormItem & { productName: string };

const initialState: PurchaseFormState = {};

export function PurchaseForm({ products }: PurchaseFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(createPurchase, initialState);
  useFormErrorToast(state.errors);
  const [items, setItems] = useState<PurchaseFormItemWithName[]>([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitCost, setUnitCost] = useState("");

  useEffect(() => {
    if (state.success) {
      router.push(`/purchases?toast=${encodeURIComponent("Compra registrada com sucesso!")}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const total = items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  function handleAddItem() {
    const product = products.find((p) => String(p.id) === productId);
    const parsedQuantity = Number(quantity);
    const parsedUnitCost = Number(unitCost);

    if (!product) {
      toast.error("Selecione um produto.");
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      toast.error("Informe uma quantidade válida.");
      return;
    }
    if (!(parsedUnitCost > 0)) {
      toast.error("Informe um custo unitário válido.");
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        productId: product.id,
        productName: product.name,
        quantity: parsedQuantity,
        unitCost: parsedUnitCost,
      },
    ]);
    setProductId("");
    setQuantity("");
    setUnitCost("");
  }

  function handleRemoveItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="supplierName">Fornecedor</Label>
        <Input id="supplierName" name="supplierName" defaultValue="Famagas" />
        {state.errors?.supplierName && (
          <p className="text-sm text-destructive">{state.errors.supplierName[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="purchasedAt">Data da compra</Label>
        <Input
          id="purchasedAt"
          name="purchasedAt"
          type="date"
          defaultValue={todayDateInputValue()}
        />
        {state.errors?.purchasedAt && (
          <p className="text-sm text-destructive">{state.errors.purchasedAt[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <span className="text-sm font-medium">Itens da compra</span>

        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-1 min-w-40 flex-col gap-2">
            <Label>Produto</Label>
            <Select
              items={products.map((product) => ({ value: String(product.id), label: product.name }))}
              value={productId}
              onValueChange={(value) => setProductId(value ?? "")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.id} value={String(product.id)}>
                    {product.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-28 flex-col gap-2">
            <Label>Quantidade</Label>
            <Input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div className="flex w-32 flex-col gap-2">
            <Label>Custo unitário</Label>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
            />
          </div>
          <Button type="button" variant="outline" onClick={handleAddItem}>
            Adicionar item
          </Button>
        </div>

        {items.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Custo unitário</TableHead>
                <TableHead>Subtotal</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={`${item.productId}-${index}`}>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{formatCurrency(item.unitCost)}</TableCell>
                  <TableCell>{formatCurrency(item.quantity * item.unitCost)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(index)}
                    >
                      Remover
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {items.length > 0 && (
          <p className="text-right text-sm font-medium">Total: {formatCurrency(total)}</p>
        )}

        {state.errors?.items && (
          <p className="text-sm text-destructive">{state.errors.items[0]}</p>
        )}
      </div>

      <input
        type="hidden"
        name="items"
        value={JSON.stringify(
          items.map(({ productId: id, quantity: qty, unitCost: cost }) => ({
            productId: id,
            quantity: qty,
            unitCost: cost,
          })),
        )}
      />

      <Button type="submit" disabled={isPending || items.length === 0}>
        {isPending ? "Salvando..." : "Registrar compra"}
      </Button>
    </form>
  );
}
