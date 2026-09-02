import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { getPurchaseById, getPurchaseItems } from "@/api/features/purchases/purchase.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { formatCurrency } from "@/utils/format-currency";

type PurchaseDetailsPageProps = {
  params: Promise<{ id: string }>;
};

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
  purchase: Awaited<ReturnType<typeof getPurchaseById>> | null;
  purchaseItems: Awaited<ReturnType<typeof getPurchaseItems>>;
};

export default async function PurchaseDetailsPage({ params }: PurchaseDetailsPageProps) {
  const { id } = await params;
  const purchaseId = Number(id);
  const { purchase, purchaseItems: items } = Number.isNaN(purchaseId)
    ? { purchase: null, purchaseItems: [] }
    : await executeGraphQL<PurchaseQueryResult>(PURCHASE_QUERY, { id: purchaseId });

  if (!purchase) {
    notFound();
  }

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

      <p className="text-right text-lg font-semibold">
        Total: {formatCurrency(purchase.totalCost)}
      </p>
    </div>
  );
}
