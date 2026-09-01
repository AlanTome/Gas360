import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getPurchaseById, getPurchaseItems } from "@/server/features/purchases/purchase.repository";
import { formatCurrency } from "@/utils/format-currency";

type PurchaseDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PurchaseDetailsPage({ params }: PurchaseDetailsPageProps) {
  const { id } = await params;
  const purchaseId = Number(id);
  const purchase = Number.isNaN(purchaseId) ? undefined : await getPurchaseById(purchaseId);

  if (!purchase) {
    notFound();
  }

  const items = await getPurchaseItems(purchase.id);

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
