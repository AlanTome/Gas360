import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/format-currency";

import type { MonthlySummary } from "@/server/features/finance/finance.repository";

type MonthlyTrendTableProps = {
  months: MonthlySummary[];
};

export function MonthlyTrendTable({ months }: MonthlyTrendTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mês</TableHead>
          <TableHead>Faturamento</TableHead>
          <TableHead>Lucro líquido</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {months.map((month) => (
          <TableRow key={`${month.year}-${month.month}`}>
            <TableCell className="font-medium">{month.label}</TableCell>
            <TableCell className="tabular-nums">{formatCurrency(month.revenue)}</TableCell>
            <TableCell className="tabular-nums">{formatCurrency(month.netProfit)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
