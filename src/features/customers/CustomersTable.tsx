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

import { setCustomerActive } from "./actions";
import type { getCustomers } from "./queries";

type CustomersTableProps = {
  customers: Awaited<ReturnType<typeof getCustomers>>;
};

export function CustomersTable({ customers }: CustomersTableProps) {
  if (customers.length === 0) {
    return <p className="text-muted-foreground">Nenhum cliente cadastrado ainda.</p>;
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
              <form action={setCustomerActive.bind(null, customer.id, !customer.active)}>
                <Button variant="ghost" size="sm" type="submit">
                  {customer.active ? "Inativar" : "Ativar"}
                </Button>
              </form>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
