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

import { setCustomerActive } from "./actions";
import type { getCustomers } from "./queries";

type CustomersTableProps = {
  customers: Awaited<ReturnType<typeof getCustomers>>["items"];
  search?: string;
  canManageSensitive: boolean;
};

export function CustomersTable({ customers, search, canManageSensitive }: CustomersTableProps) {
  if (customers.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhum cliente encontrado para "${search}".` : "Nenhum cliente cadastrado ainda."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Telefone</TableHead>
          <TableHead>Endereço</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow key={customer.id}>
            <TableCell className="font-medium">{customer.name}</TableCell>
            <TableCell>{customer.phone ?? "—"}</TableCell>
            <TableCell>{customer.address ?? "—"}</TableCell>
            <TableCell>
              <Badge variant={customer.active ? "default" : "secondary"}>
                {customer.active ? "Ativo" : "Inativo"}
              </Badge>
            </TableCell>
            <TableCell className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href={`/customers/${customer.id}/edit`}>Editar</Link>}
              />
              {canManageSensitive &&
                (customer.active ? (
                  <ConfirmActionButton
                    action={setCustomerActive.bind(null, customer.id, false, customer.name)}
                    label="Inativar"
                    title={`Inativar ${customer.name}?`}
                    description="O cliente deixa de aparecer para seleção em novas vendas. Você pode reativar quando quiser."
                    confirmLabel="Inativar"
                    successMessage="Cliente inativado."
                  />
                ) : (
                  <ActionButton
                    action={setCustomerActive.bind(null, customer.id, true, customer.name)}
                    label="Ativar"
                    successMessage="Cliente ativado."
                  />
                ))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
