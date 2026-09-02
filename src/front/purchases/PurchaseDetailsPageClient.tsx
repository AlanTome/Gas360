"use client";

import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { formatCurrency } from "@/utils/format-currency";

const PURCHASE_QUERY = /* GraphQL */ `
  query PurchaseDetails($id: Int!) {
    purchase(id: $id) {
      id
      supplierName
      purchasedAt
      totalCost
    }
    purchaseItems(purchaseId: $id) {
      id
      productName
      quantity
      unitCost
    }
  }
`;

type PurchaseQueryResult = {
  purchase: { id: number; supplierName: string; purchasedAt: string; totalCost: string } | null;
  purchaseItems: { id: number; productName: string; quantity: number; unitCost: string }[];
};

type PurchaseDetailsPageClientProps = {
  purchaseId: number;
};

export function PurchaseDetailsPageClient({ purchaseId }: PurchaseDetailsPageClientProps) {
  const { data, loading } = useGraphQLQuery<PurchaseQueryResult>(PURCHASE_QUERY, { id: purchaseId });

  if (loading) return null;

  if (!data?.purchase) {
    notFound();
  }

  const { purchase, purchaseItems: items } = data;

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Compra #{purchase.id}</h1>
        </div>
        <p className="text-muted-foreground">
          {purchase.supplierName} —{" "}
          {new Date(purchase.purchasedAt).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produto</TableHead>
            <TableHead>Quantidade</TableHead>
            <TableHead>Custo unitário</TableHead>
            <TableHead>Subtotal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.productName}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{formatCurrency(item.unitCost)}</TableCell>
              <TableCell>{formatCurrency(Number(item.unitCost) * item.quantity)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <p className="text-right text-lg font-semibold">Total: {formatCurrency(purchase.totalCost)}</p>
    </div>
  );
}
