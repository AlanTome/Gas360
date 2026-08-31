import Link from "next/link";

import { ActionButton } from "@/components/action-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { setPaymentMethodActive } from "./actions";
import type { getPaymentMethods } from "./queries";

type PaymentMethodsTableProps = {
  paymentMethods: Awaited<ReturnType<typeof getPaymentMethods>>["items"];
  canManageSensitive: boolean;
  search?: string;
};

export function PaymentMethodsTable({ paymentMethods, canManageSensitive, search }: PaymentMethodsTableProps) {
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
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false} render={<Link href={`/payment-methods/${method.id}/edit`}>Editar</Link>}
                  />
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
  );
}
