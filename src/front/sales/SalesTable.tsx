import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

export type SalesTableRow = {
  id: number;
  status: string;
  totalAmount: string;
  soldAt: string;
  paymentMethodName: string | null;
  customerName: string | null;
};

type SalesTableProps = {
  sales: SalesTableRow[];
  search?: string;
};

export function SalesTable({ sales, search }: SalesTableProps) {
  if (sales.length === 0) {
    return (
      <p className="text-muted-foreground">
        {search ? `Nenhuma venda encontrada para "${search}".` : "Nenhuma venda registrada ainda."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Cliente</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Pagamento</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => (
          <TableRow key={sale.id}>
            <TableCell>
              {new Date(sale.soldAt).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
            </TableCell>
            <TableCell>{sale.customerName ?? "—"}</TableCell>
            <TableCell className="font-medium">{formatCurrency(sale.totalAmount)}</TableCell>
            <TableCell>{sale.paymentMethodName ?? "—"}</TableCell>
            <TableCell>
              <Badge
                variant="secondary"
                className={sale.status === "completed" ? "bg-emerald-600 text-white" : undefined}
              >
                {sale.status === "completed" ? "Concluída" : "Cancelada"}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <Button
                variant="outline"
                size="sm"
                nativeButton={false} render={<Link href={`/sales/${sale.id}`}>Ver detalhes</Link>}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
