import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

export type PurchasesTableRow = {
  id: number;
  supplierName: string;
  purchasedAt: string;
  totalCost: string;
  itemCount: number;
};

type PurchasesTableProps = {
  purchases: PurchasesTableRow[];
  search?: string;
};

export function PurchasesTable({ purchases, search }: PurchasesTableProps) {
  if (purchases.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhuma compra encontrada para "${search}".` : "Nenhuma compra registrada ainda."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Fornecedor</TableHead>
          <TableHead>Itens</TableHead>
          <TableHead>Total</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {purchases.map((purchase) => (
          <TableRow key={purchase.id}>
            <TableCell>{new Date(purchase.purchasedAt).toLocaleDateString("pt-BR", { timeZone: "UTC" })}</TableCell>
            <TableCell className="font-medium">{purchase.supplierName}</TableCell>
            <TableCell>{purchase.itemCount}</TableCell>
            <TableCell>{formatCurrency(purchase.totalCost)}</TableCell>
            <TableCell className="text-right">
              <Button
                variant="outline"
                size="sm"
                nativeButton={false} render={<Link href={`/purchases/${purchase.id}`}>Ver detalhes</Link>}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
