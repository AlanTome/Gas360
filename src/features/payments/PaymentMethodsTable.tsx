"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ActionButton } from "@/components/action-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { setPaymentMethodActive, updatePaymentMethod } from "@/server/features/payments/payment-method.actions";
import { PaymentMethodForm } from "./PaymentMethodForm";
import type { getPaymentMethods } from "@/server/features/payments/payment-method.repository";

type PaymentMethodsTableMethod = Awaited<ReturnType<typeof getPaymentMethods>>["items"][number];

type PaymentMethodsTableProps = {
  paymentMethods: PaymentMethodsTableMethod[];
  canManageSensitive: boolean;
  search?: string;
};

export function PaymentMethodsTable({ paymentMethods, canManageSensitive, search }: PaymentMethodsTableProps) {
  const router = useRouter();
  const [editingMethod, setEditingMethod] = useState<PaymentMethodsTableMethod | null>(null);

  function handleSuccess() {
    setEditingMethod(null);
    toast.success("Forma de pagamento atualizada com sucesso!");
    router.refresh();
  }

  if (paymentMethods.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search
          ? `Nenhuma forma de pagamento encontrada para "${search}".`
          : "Nenhuma forma de pagamento cadastrada ainda."}
      </p>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Taxa</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paymentMethods.map((method) => (
            <TableRow key={method.id}>
              <TableCell className="font-medium">{method.name}</TableCell>
              <TableCell>{Number(method.feePercentage).toFixed(2)}%</TableCell>
              <TableCell>
                <Badge variant={method.active ? "default" : "secondary"}>
                  {method.active ? "Ativo" : "Inativo"}
                </Badge>
              </TableCell>
              <TableCell className="flex justify-end gap-2">
                {canManageSensitive && (
                  <>
                    <Button variant="outline" size="sm" onClick={() => setEditingMethod(method)}>
                      Editar
                    </Button>
                    {method.active ? (
                      <ConfirmActionButton
                        action={setPaymentMethodActive.bind(null, method.id, false, method.name)}
                        label="Inativar"
                        title={`Inativar ${method.name}?`}
                        description="A forma de pagamento deixa de aparecer para seleção em novas vendas. Você pode reativar quando quiser."
                        confirmLabel="Inativar"
                        successMessage="Forma de pagamento inativada."
                      />
                    ) : (
                      <ActionButton
                        action={setPaymentMethodActive.bind(null, method.id, true, method.name)}
                        label="Ativar"
                        successMessage="Forma de pagamento ativada."
                      />
                    )}
                  </>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Sheet open={editingMethod !== null} onOpenChange={(open) => !open && setEditingMethod(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Editar forma de pagamento</SheetTitle>
            <SheetDescription>
              {editingMethod ? `Atualize os dados de ${editingMethod.name}.` : null}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {editingMethod && (
              <PaymentMethodForm
                key={editingMethod.id}
                action={updatePaymentMethod.bind(null, editingMethod.id)}
                paymentMethod={editingMethod}
                submitLabel="Salvar alterações"
                onSuccess={handleSuccess}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
