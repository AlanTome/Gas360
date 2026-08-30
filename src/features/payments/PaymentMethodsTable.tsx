import Link from "next/link";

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
  paymentMethods: Awaited<ReturnType<typeof getPaymentMethods>>;
};

export function PaymentMethodsTable({ paymentMethods }: PaymentMethodsTableProps) {
  if (paymentMethods.length === 0) {
    return <p className="text-muted-foreground">Nenhuma forma de pagamento cadastrada ainda.</p>;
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
              <Button
                variant="outline"
                size="sm"
                nativeButton={false} render={<Link href={`/payment-methods/${method.id}/edit`}>Editar</Link>}
              />
              <form action={setPaymentMethodActive.bind(null, method.id, !method.active)}>
                <Button variant="ghost" size="sm" type="submit">
                  {method.active ? "Inativar" : "Ativar"}
                </Button>
              </form>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
