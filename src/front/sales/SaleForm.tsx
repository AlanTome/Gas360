"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxEmpty,
  ComboboxIcon,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/components/ui/combobox";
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
import { NewCustomerButton } from "@/front/customers/NewCustomerButton";
import { useFormErrorToast } from "@/hooks/use-form-error-toast";
import { formatCurrency } from "@/utils/format-currency";
import { formatPhone } from "@/utils/format-phone";
import { todayDateInputValue } from "@/utils/today-date-input-value";

import { createSale, type SaleFormState } from "./sale.client";

type SaleFormItem = {
  productId: number;
  quantity: number;
  unitPrice: number;
};

type SaleFormProduct = {
  id: number;
  name: string;
  salePrice: string;
};

type SaleFormPaymentMethod = {
  id: number;
  name: string;
};

type SaleFormCustomer = {
  id: number;
  name: string;
  phone: string | null;
};

type SaleFormProps = {
  products: SaleFormProduct[];
  paymentMethods: SaleFormPaymentMethod[];
  customers: SaleFormCustomer[];
  onCustomerCreated?: () => void;
};

type SaleFormItemWithName = SaleFormItem & { productName: string };

type CustomerComboboxItem = {
  value: string;
  label: string;
  phone: string | null;
};

const initialState: SaleFormState = {};

export function SaleForm({ products, paymentMethods, customers, onCustomerCreated }: SaleFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(createSale, initialState);
  useFormErrorToast(state.errors);
  const [items, setItems] = useState<SaleFormItemWithName[]>([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("");

  useEffect(() => {
    if (state.success) {
      router.push(`/sales?toast=${encodeURIComponent("Venda registrada com sucesso!")}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  function handleSelectProduct(value: string | null) {
    setProductId(value ?? "");
    const product = products.find((p) => String(p.id) === value);
    if (product) {
      setUnitPrice(product.salePrice);
    }
  }

  function handleAddItem() {
    const product = products.find((p) => String(p.id) === productId);
    const parsedQuantity = Number(quantity);
    const parsedUnitPrice = Number(unitPrice);

    if (!product) {
      toast.error("Selecione um produto.");
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      toast.error("Informe uma quantidade válida.");
      return;
    }
    if (!(parsedUnitPrice > 0)) {
      toast.error("Informe um preço unitário válido.");
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        productId: product.id,
        productName: product.name,
        quantity: parsedQuantity,
        unitPrice: parsedUnitPrice,
      },
    ]);
    setProductId("");
    setQuantity("1");
    setUnitPrice("");
  }

  function handleRemoveItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="soldAt">Data da venda</Label>
        <Input id="soldAt" name="soldAt" type="date" defaultValue={todayDateInputValue()} />
        {state.errors?.soldAt && (
          <p className="text-sm text-destructive">{state.errors.soldAt[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="customerId">Cliente (opcional)</Label>
          <NewCustomerButton
            trigger={
              <Button variant="link" size="sm" className="h-auto p-0 text-sm">
                + Novo cliente
              </Button>
            }
            onCreated={onCustomerCreated}
          />
        </div>
        <Combobox<CustomerComboboxItem>
          name="customerId"
          items={customers.map((customer) => ({
            value: String(customer.id),
            label: customer.name,
            phone: customer.phone,
          }))}
          filter={(item, query) => {
            const q = query.trim().toLowerCase();
            if (!q) return true;
            const digits = q.replace(/\D/g, "");
            return (
              item.label.toLowerCase().includes(q) ||
              (digits.length > 0 && !!item.phone && item.phone.replace(/\D/g, "").includes(digits))
            );
          }}
        >
          <ComboboxInputGroup>
            <ComboboxInput id="customerId" placeholder="Buscar por nome ou telefone..." />
            <ComboboxIcon />
          </ComboboxInputGroup>
          <ComboboxPopup>
            <ComboboxEmpty>Nenhum cliente encontrado.</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                  {item.phone && (
                    <span className="text-xs text-muted-foreground">{formatPhone(item.phone)}</span>
                  )}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
        {state.errors?.customerId && (
          <p className="text-sm text-destructive">{state.errors.customerId[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <span className="text-sm font-medium">Itens da venda</span>

        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-1 min-w-40 flex-col gap-2">
            <Label>Produto</Label>
            <Select
              items={products.map((product) => ({ value: String(product.id), label: product.name }))}
              value={productId}
              onValueChange={handleSelectProduct}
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
          <div className="flex w-24 flex-col gap-2">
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
            <Label>Preço unitário</Label>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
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
                <TableHead>Preço unitário</TableHead>
                <TableHead>Subtotal</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={`${item.productId}-${index}`}>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                  <TableCell>{formatCurrency(item.quantity * item.unitPrice)}</TableCell>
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
          <p className="text-right text-lg font-semibold">Total: {formatCurrency(total)}</p>
        )}

        {state.errors?.items && (
          <p className="text-sm text-destructive">{state.errors.items[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="paymentMethodId">Forma de pagamento</Label>
        <Select
          name="paymentMethodId"
          items={paymentMethods.map((method) => ({ value: String(method.id), label: method.name }))}
        >
          <SelectTrigger id="paymentMethodId" className="w-full">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            {paymentMethods.map((method) => (
              <SelectItem key={method.id} value={String(method.id)}>
                {method.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.errors?.paymentMethodId && (
          <p className="text-sm text-destructive">{state.errors.paymentMethodId[0]}</p>
        )}
      </div>

      <input
        type="hidden"
        name="items"
        value={JSON.stringify(
          items.map(({ productId: id, quantity: qty, unitPrice: price }) => ({
            productId: id,
            quantity: qty,
            unitPrice: price,
          })),
        )}
      />

      <Button type="submit" disabled={isPending || items.length === 0}>
        {isPending ? "Salvando..." : "Registrar venda"}
      </Button>
    </form>
  );
}
