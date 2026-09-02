"use client";

import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { ConfirmActionButton } from "@/components/confirm-action-button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { formatCurrency } from "@/utils/format-currency";

import { cancelSale } from "./sale.client";

const SALE_DETAILS_QUERY = /* GraphQL */ `
  query SaleDetails($id: Int!) {
    sale(id: $id) {
      id
      status
      totalAmount
      soldAt
      customer {
        name
        phone
        address
      }
    }
    saleItems(saleId: $id) {
      id
      productName
      quantity
      unitPrice
    }
    salePayment(saleId: $id) {
      amount
      feeAmount
      paymentMethodName
    }
  }
`;

type SaleDetailsQueryResult = {
  sale: {
    id: number;
    status: string;
    totalAmount: string;
    soldAt: string;
    customer: { name: string; phone: string | null; address: string | null } | null;
  } | null;
  saleItems: { id: number; productName: string; quantity: number; unitPrice: string }[];
  salePayment: { amount: string; feeAmount: string | null; paymentMethodName: string } | null;
};

type SaleDetailsPageClientProps = {
  saleId: number;
  canManageSensitive: boolean;
};

export function SaleDetailsPageClient({ saleId, canManageSensitive }: SaleDetailsPageClientProps) {
  const { data, loading, refetch } = useGraphQLQuery<SaleDetailsQueryResult>(SALE_DETAILS_QUERY, {
    id: saleId,
  });

  if (loading) return null;

  if (!data?.sale) {
    notFound();
  }

  const { sale, saleItems: items, salePayment: payment } = data;
  const customer = sale.customer;

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BackButton />
            <h1 className="text-2xl font-semibold">Venda #{sale.id}</h1>
          </div>
          <p className="text-muted-foreground">
            {new Date(sale.soldAt).toLocaleDateString("pt-BR", { timeZone: "UTC" })} — {payment?.paymentMethodName}
          </p>
          {customer && (
            <p className="text-muted-foreground">
              Cliente: {customer.name}
              {customer.phone ? ` — ${customer.phone}` : ""}
              {customer.address ? ` — ${customer.address}` : ""}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant="secondary"
            className={sale.status === "completed" ? "bg-emerald-600 text-white" : undefined}
          >
            {sale.status === "completed" ? "Concluída" : "Cancelada"}
          </Badge>
          {sale.status === "completed" && canManageSensitive && (
            <ConfirmActionButton
              action={async () => {
                await cancelSale(sale.id);
                refetch();
              }}
              label="Cancelar venda"
              title="Cancelar esta venda?"
              description="O estoque dos itens vendidos volta a ficar disponível. Essa ação não pode ser desfeita."
              confirmLabel="Cancelar venda"
              successMessage="Venda cancelada."
              variant="destructive"
              size="default"
            />
          )}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produto</TableHead>
            <TableHead>Quantidade</TableHead>
            <TableHead>Preço unitário</TableHead>
            <TableHead>Subtotal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.productName}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
              <TableCell>{formatCurrency(Number(item.unitPrice) * item.quantity)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <p className="text-right text-lg font-semibold">Total: {formatCurrency(sale.totalAmount)}</p>
    </div>
  );
}
