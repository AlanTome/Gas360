"use client";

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

import { formatCpf } from "@/utils/format-cpf";
import { formatPhone } from "@/utils/format-phone";

import { setCustomerActive, updateCustomer } from "./customer.client";
import { CustomerForm } from "./CustomerForm";

export type CustomersTableCustomer = {
  id: number;
  name: string;
  phone: string | null;
  address: string | null;
  cpf: string | null;
  active: boolean;
};

type CustomersTableProps = {
  customers: CustomersTableCustomer[];
  search?: string;
  canManageSensitive: boolean;
  refetch: () => void;
};

export function CustomersTable({ customers, search, canManageSensitive, refetch }: CustomersTableProps) {
  const [editingCustomer, setEditingCustomer] = useState<CustomersTableCustomer | null>(null);

  function handleSuccess() {
    setEditingCustomer(null);
    toast.success("Cliente atualizado com sucesso!");
    refetch();
  }

  if (customers.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhum cliente encontrado para "${search}".` : "Nenhum cliente cadastrado ainda."}
      </p>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Telefone</TableHead>
            <TableHead>CPF</TableHead>
            <TableHead>Endereço</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell className="font-medium">{customer.name}</TableCell>
              <TableCell>{customer.phone ? formatPhone(customer.phone) : "—"}</TableCell>
              <TableCell>{customer.cpf ? formatCpf(customer.cpf) : "—"}</TableCell>
              <TableCell>{customer.address ?? "—"}</TableCell>
              <TableCell>
                <Badge variant={customer.active ? "default" : "secondary"}>
                  {customer.active ? "Ativo" : "Inativo"}
                </Badge>
              </TableCell>
              <TableCell className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingCustomer(customer)}>
                  Editar
                </Button>
                {canManageSensitive &&
                  (customer.active ? (
                    <ConfirmActionButton
                      action={async () => {
                        await setCustomerActive(customer.id, false, customer.name);
                        refetch();
                      }}
                      label="Inativar"
                      title={`Inativar ${customer.name}?`}
                      description="O cliente deixa de aparecer para seleção em novas vendas. Você pode reativar quando quiser."
                      confirmLabel="Inativar"
                      successMessage="Cliente inativado."
                    />
                  ) : (
                    <ActionButton
                      action={async () => {
                        await setCustomerActive(customer.id, true, customer.name);
                        refetch();
                      }}
                      label="Ativar"
                      successMessage="Cliente ativado."
                    />
                  ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Sheet
        open={editingCustomer !== null}
        onOpenChange={(open) => !open && setEditingCustomer(null)}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Editar cliente</SheetTitle>
            <SheetDescription>
              {editingCustomer ? `Atualize os dados de ${editingCustomer.name}.` : null}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {editingCustomer && (
              <CustomerForm
                key={editingCustomer.id}
                action={updateCustomer.bind(null, editingCustomer.id)}
                customer={editingCustomer}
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
